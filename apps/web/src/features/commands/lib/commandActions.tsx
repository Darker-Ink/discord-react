import type { MessageActions } from 'discord-mana';
import { CommandMention } from '@/features/commands/components/CommandMention';
import { UsedCommandPopout } from '@/features/commands/components/UsedCommandPopout';

/** What commands in messages do, for everything that reads `MessageActionsContext`. */
export const COMMAND_ACTIONS = {
  renderCommandMention: (target) => <CommandMention {...target} />,
  renderUsedCommandPopout: (target) => <UsedCommandPopout {...target} />,
} satisfies Pick<MessageActions, 'renderCommandMention' | 'renderUsedCommandPopout'>;
