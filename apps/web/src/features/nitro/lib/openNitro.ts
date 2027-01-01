import { DiscordURL } from '@discord/core';
import { openDiscord } from '@/features/billing';

/** Nitro is only bought on Discord's own page. */
export const openNitro = () => openDiscord(DiscordURL.Nitro);
