interface ImportMetaEnv {
  /** The short hash of the commit that's built, or empty. */
  readonly COMMIT: string;

  readonly VITE_API_ENDPOINT?: string;
  readonly VITE_GATEWAY_ENDPOINT?: string;
  readonly VITE_CDN_ENDPOINT?: string;
  readonly VITE_MEDIA_PROXY_ENDPOINT?: string;
  readonly VITE_REMOTE_AUTH_ENDPOINT?: string;
}
