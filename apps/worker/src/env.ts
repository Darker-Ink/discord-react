export interface StoredFile {
  body: ReadableStream;
  size: number;
  text: () => Promise<string>;
}

/** The parts of Cloudflare that are used here. Their names are in `wrangler.jsonc`. */
export interface Env {
  ASSETS: { fetch: (request: Request | URL) => Promise<Response> };

  /** Missing until R2 is set up. */
  BUCKET?: { get: (key: string) => Promise<StoredFile | null> };
}
