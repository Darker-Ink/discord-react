export type ClientPlatform = 'web' | 'windows' | 'mac' | 'linux';

/** The part that's the same for everyone on a build. */
export interface BaseProperties {
  os: string;
  os_version: string;
  browser: string;
  browser_user_agent: string;
  browser_version: string;
  system_locale: string;
  release_channel: string;
  client_build_number: number;

  /** Some fields only exist on some platforms, like `os_arch` or `distro`. */
  [name: string]: string | number | boolean | null;
}

/** New on every launch. */
export interface LaunchProperties {
  client_launch_id: string;
  launch_signature: string;
  client_heartbeat_session_id: string;
}

export type ClientAppState = 'focused' | 'unfocused';

/** What Discord calls super properties. */
export type ClientProperties = BaseProperties & LaunchProperties & { client_app_state: ClientAppState };
