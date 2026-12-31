import type { Channel } from '@discord-react/core';
import { setCDNEndpoints } from 'discord-mana';
import { client } from './client';

const { cdn, mediaProxy } = client.endpoints;

setCDNEndpoints(cdn, mediaProxy);

/** discord-mana has the URLs for people and servers. */
export const getGroupIconURL = ({ id, icon }: Channel, size: number) => {
  return icon ? `${cdn}/channel-icons/${id}/${icon}.webp?size=${size}` : null;
};
