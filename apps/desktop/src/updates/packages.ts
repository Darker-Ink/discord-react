import type { Manifest, PackedFile, WebFile } from '@discord/updates';
import { net } from 'electron';
import { promises } from 'node:original-fs';
import { join } from 'node:path';
import { decompressFile } from '@desktop/downloads/decompressFile';
import { downloadFile, type OnBytes } from '@desktop/downloads/downloadFile';
import type { Package } from '@desktop/downloads/runPackages';
import { untar } from '@desktop/downloads/untar';
import { createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { brotliDecompress } from 'node:zlib';
import { BUILD } from './build';
import { getDownloadsFolder, getFilesFolder, getHostFolder, getUnfinishedHostFolder, hasHost } from './folders';
import type { Version } from './versions';
import { getMissingFiles, getStoredFile, saveWebList } from './webPart';

// Electron's own functions for files take an `app.asar` for a folder.
const { mkdir, rename, rm } = promises;

const decompress = promisify(brotliDecompress);

/** The web part has many small files. */
const PARALLEL_FILES = 12;

const toRemoteFile = ({ download }: PackedFile) => ({
  url: `${BUILD!.address}/files/${download.sha256}`,
  sha256: download.sha256,
});

/** Which files the web part has. */
const fetchWebList = async (packed: PackedFile): Promise<WebFile[]> => {
  const response = await net.fetch(toRemoteFile(packed).url, { credentials: 'omit' });
  const content = await decompress(Buffer.from(await response.arrayBuffer()));

  if (createHash('sha256').update(content).digest('hex') !== packed.sha256) {
    throw new Error("The list of files isn't the one that was expected");
  }

  return JSON.parse(content.toString()) as WebFile[];
};

const downloadWebFile = async (file: WebFile, onBytes: OnBytes) => {
  const target = getStoredFile(file);
  const download = join(getDownloadsFolder(), file.sha256);

  await downloadFile(toRemoteFile(file), download, onBytes);
  await decompressFile(download, `${download}.part`, file.sha256);
  await rename(`${download}.part`, target);
  await rm(download);
};

const createWebPackage = (files: WebFile[], release: number): Package => {
  // Some have the same content under two names.
  const missing = [...new Map(getMissingFiles(files).map((file) => [getStoredFile(file), file])).values()];

  return {
    size: missing.reduce((sum, { download }) => sum + download.size, 0),

    download: async (onBytes) => {
      const waiting = [...missing];

      const work = async () => {
        for (let file = waiting.pop(); file; file = waiting.pop()) {
          await downloadWebFile(file, onBytes);
        }
      };

      await mkdir(getFilesFolder(), { recursive: true });
      await Promise.all(Array.from({ length: PARALLEL_FILES }, work));
    },

    install: () => saveWebList(release, files),
  };
};

const createHostPackage = ({ host }: Manifest): Package => {
  const download = join(getDownloadsFolder(), host.sha256);
  const archive = `${download}.tar`;
  const folder = getHostFolder(host.version);
  const unfinished = getUnfinishedHostFolder(host.version);

  return {
    size: host.download.size,
    download: (onBytes) => downloadFile(toRemoteFile(host), download, onBytes),

    install: async () => {
      await decompressFile(download, archive, host.sha256);
      await rm(unfinished, { recursive: true, force: true });
      await untar(archive, unfinished);
      await rm(folder, { recursive: true, force: true });
      await rename(unfinished, folder);
      await Promise.all([download, archive].map((file) => rm(file)));
    },
  };
};

/** What an update needs that isn't here yet. */
export const getUpdatePackages = async (manifest: Manifest, { release, host }: Version): Promise<Package[]> => {
  const packages: Package[] = [];

  if (host !== BUILD!.version && !hasHost(host)) {
    packages.push(createHostPackage(manifest));
  }

  const files = await fetchWebList(manifest.web);

  if (getMissingFiles(files).length > 0) {
    packages.push(createWebPackage(files, release));
  } else {
    await saveWebList(release, files);
  }

  return packages;
};
