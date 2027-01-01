import { mkdir, rename, rm } from 'node:fs/promises';
import { decompressFile } from '@desktop/downloads/decompressFile';
import { downloadFile } from '@desktop/downloads/downloadFile';
import type { Package } from '@desktop/downloads/runPackages';
import { untar } from '@desktop/downloads/untar';
import { getMissingModules, getModuleFolder } from './folders';
import type { ModuleToInstall } from './types';

/** What belongs to the module is in here. */
const FILES = 'files/';

/** Packages for parts of the modules that aren't used. */
const UNUSED = 'files/node_modules/';

/** Downloads a module from Discord and unpacks it, but only exactly the pinned one. */
const createPackage = (pinned: ModuleToInstall): Package => {
  const folder = getModuleFolder(pinned);
  const unfinished = `${folder}.part`;
  const download = `${folder}.distro`;
  const archive = `${folder}.tar`;

  return {
    size: pinned.size,
    isOptional: true,
    download: (onBytes) => downloadFile(pinned, download, onBytes),

    install: async () => {
      await rm(unfinished, { recursive: true, force: true });
      await mkdir(unfinished, { recursive: true });
      await decompressFile(download, archive);

      await untar(archive, unfinished, (name) => {
        return name.startsWith(FILES) && !name.startsWith(UNUSED) ? name.slice(FILES.length) : null;
      });

      await rename(unfinished, folder);
      await Promise.all([download, archive].map((file) => rm(file, { force: true })));
    },
  };
};

/** Discord's native modules that aren't here yet, which only happens after an update. */
export const getModulePackages = () => getMissingModules().map(createPackage);
