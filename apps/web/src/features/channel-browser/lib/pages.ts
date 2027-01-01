import { GuildFeature, type Guild } from '@discord/core';
import { navigate } from 'wouter/use-browser-location';
import { getChannelPath } from '@/shared/lib/routes';

/** These take the place of the channel in the address. */
export const BROWSER_PAGE = 'channel-browser';
export const CUSTOMIZE_PAGE = 'customize-community';

/** It's missing from the enum. */
const ONBOARDING_PROMPTS = 'GUILD_ONBOARDING_HAS_PROMPTS' as GuildFeature;

/** Whether the server asks its members questions. Without them there's only the list of channels. */
export const hasQuestions = (guild: Guild) => guild.features.includes(ONBOARDING_PROMPTS);

export const isCommunity = (guild: Guild) => guild.features.includes(GuildFeature.Community);

export const openChannelBrowser = (guildId: string) => navigate(getChannelPath(guildId, BROWSER_PAGE));

export const openCustomize = (guildId: string) => navigate(getChannelPath(guildId, CUSTOMIZE_PAGE));
