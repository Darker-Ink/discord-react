declare module 'virtual:client-properties' {
  import type { BaseProperties, ClientPlatform } from '@discord/core';

  const properties: Record<ClientPlatform, BaseProperties>;

  export default properties;
}
