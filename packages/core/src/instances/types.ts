export interface InstanceEndpoints {
  api: string;
  gateway: string;
  cdn: string;
  web?: string;
  mediaProxy?: string;
  remoteAuth?: string;
}

/** A server the client can talk to. URLs are absolute, without a trailing slash; requests go to `{api}/v{apiVersion}`. */
export interface Instance {
  id: string;
  name: string;
  software: { name: string; version?: string };
  endpoints: InstanceEndpoints;
  apiVersion: number;
}
