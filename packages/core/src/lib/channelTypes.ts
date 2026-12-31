import { ChannelType } from 'discord-api-types/v10';
import type { Channel } from '@core/types';

const THREADS = new Set([ChannelType.AnnouncementThread, ChannelType.PublicThread, ChannelType.PrivateThread]);
const PRIVATE = new Set([ChannelType.DM, ChannelType.GroupDM]);
const VOCAL = new Set([ChannelType.GuildVoice, ChannelType.GuildStageVoice]);

/** Channels that show messages when they're opened. */
const TEXT = new Set([...THREADS, ...PRIVATE, ...VOCAL, ChannelType.GuildText, ChannelType.GuildAnnouncement]);

export const isThread = ({ type }: Channel) => THREADS.has(type);

export const isPrivateChannel = ({ type }: Channel) => PRIVATE.has(type);

export const isVocal = ({ type }: Channel) => VOCAL.has(type);

export const isTextBased = ({ type }: Channel) => TEXT.has(type);

export const isCategory = ({ type }: Channel) => type === ChannelType.GuildCategory;
