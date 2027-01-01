import type { Application, CommandApplication } from '@discord/core';
import type { ApplicationCommandSection, ScoredApplicationCommand } from 'discord-mana';

/** An app, as far as the launcher knows it. Discord's own commands count as one too. */
export type LauncherApp = Pick<CommandApplication, 'id' | 'name' | 'icon' | 'bot'> &
  Partial<Omit<Application, 'flags' | 'bot'>> & { flags?: number | string };

/** What's shown over the search. */
export type LauncherView =
  { name: 'home' } | { name: 'list'; title: string; apps: LauncherApp[] } | { name: 'app'; app: LauncherApp };

export interface FoundCommand {
  command: ScoredApplicationCommand;
  app: LauncherApp;
  section: ApplicationCommandSection;
}
