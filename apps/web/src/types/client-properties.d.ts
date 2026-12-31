declare module 'virtual:client-properties' {
  import type { BaseProperties, ClientPlatform } from '@discord-react/core';

  const properties: Record<ClientPlatform, BaseProperties>;

  export default properties;
}
