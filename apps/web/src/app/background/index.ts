import { startCallSounds } from '@/features/call-sounds';
import { startGames } from '@/features/games';
import { startBuiltInShortcuts, startKeybinds, startPushToTalk } from '@/features/keybinds';
import { startSpelling } from '@/features/page-menus';
import { startOpeningOutsideLinks } from '@/features/links';
import { startPrograms } from '@/features/programs';
import { startPopoutWindows } from '@/features/popout-windows';
import { startSoundboard } from '@/features/soundboard';
import { startFollowingTasks } from '@/features/server-guide/lib/followTasks';
import { startStageMusic } from '@/features/stages';
import { startUpdates } from '@/features/updates';
import { startSuggestingDevices, startWatchingDeniedDevices, startWatchingFullStreams } from '@/features/voice';
import { client } from '@/shared/lib/client';
import { startKeepingScreenOn } from './keepScreenOn';
import { startTray } from '@/app/tray/startTray';
import { startKeepingOnTop } from './keepOnTop';
import { startMutingNewServers } from './muteNewServers';
import { startOpeningAppForms } from './openAppForms';
import { startOpeningFromMenu } from './openFromMenu';
import { startAwayReports } from './reportAway';
import { startReloadingAfterUpdates } from './reloadAfterUpdate';
import { startSavingBeforeClose } from './saveBeforeClose';
import { startWatchingStreaming } from './watchStreaming';
import { startZoom } from './zoom';

/** What goes on without anything on the screen. Call it once, before the login. */
export const startBackground = () => {
  // Reminders only fire once they're known, and menus show what's bookmarked.
  client.subscribe('READY', () => void client.inbox.loadSaved());

  startUpdates();
  startReloadingAfterUpdates();
  startSavingBeforeClose();
  startAwayReports();
  startKeybinds();
  startBuiltInShortcuts();
  startPushToTalk();
  startCallSounds();
  startSoundboard();
  startStageMusic();
  startTray();
  startOpeningFromMenu();
  startGames();
  startPrograms();
  startSpelling();
  startOpeningOutsideLinks();
  startWatchingStreaming();
  startPopoutWindows();
  startKeepingOnTop();
  startKeepingScreenOn();
  startMutingNewServers();
  startWatchingDeniedDevices();
  startWatchingFullStreams();
  startSuggestingDevices();
  startZoom();
  startOpeningAppForms();
  startFollowingTasks();
};
