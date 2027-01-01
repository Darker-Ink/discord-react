import type { Guild } from '@discord/core';
import { GuildIcon, GuildIconSizes } from 'discord-mana';
import styles from './GuildPicture.module.css';

export const GuildPicture = ({ guild }: { guild: Guild }) => (
  <GuildIcon className={styles.icon} guild={guild} size={GuildIconSizes.SMALL} showTooltip aria-hidden />
);
