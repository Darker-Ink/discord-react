/** Node's names, like `win32-x64`. */
export type System = `${'win32' | 'darwin' | 'linux'}-${'x64' | 'arm64'}`;

export interface FileInfo {
  sha256: string;

  /** In bytes. */
  size: number;
}

/** A file that's online compressed, at `/updates/files/<download.sha256>`. */
export interface PackedFile extends FileInfo {
  /** With Brotli. */
  download: FileInfo;
}

/** One of the web part's files. Together they're a JSON list, which is a file of its own. */
export interface WebFile extends PackedFile {
  path: string;
}

/** The app without its web part, as a tar. */
export interface HostPackage extends PackedFile {
  /** Most releases don't change it. */
  version: string;
}

/** Online as it is, at `/updates/installers/<sha256>/<name>`. */
export interface Installer extends FileInfo {
  name: string;
}

export interface Manifest {
  format: 1;
  channel: string;
  system: System;

  /** Goes up with each release. */
  release: number;

  version: string;
  commit: string;
  releasedAt: string;
  host: HostPackage;
  web: PackedFile;
  installer: Installer | null;
}

export interface SignedManifest {
  /** The `Manifest` as JSON, in exactly the form that was signed. */
  manifest: string;

  /** Base64. */
  signature: string;
}
