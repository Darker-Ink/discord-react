import type { Channel } from '@discord/core';
import type { ApplicationCommandSection, ScoredApplicationCommand } from 'discord-mana';
import { createContext, useContext } from 'react';
import type { LauncherApp, LauncherView } from './types';

export interface Launcher {
  channel: Channel;
  show: (view: LauncherView) => void;
  showApp: (app: LauncherApp) => void;
  goBack: () => void;
  close: () => void;

  /** Puts the command into the message input, to fill it in there. */
  pick: (command: ScoredApplicationCommand, section: ApplicationCommandSection) => void;
}

export const LauncherContext = createContext<Launcher | null>(null);

LauncherContext.displayName = 'LauncherContext';

export const useLauncher = () => useContext(LauncherContext)!;
