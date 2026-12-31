import type { History } from '@discord-react/core';
import { JumpToPresentBar, JumpToPresentBarTypes, MessagesErrorBar } from 'discord-mana';

interface HistoryBarProps {
  history: History;

  /** The message with the reply that was clicked. */
  returnId: string | undefined;

  onRetry: () => void;
  onReturn: (messageId: string) => void;
  onGoToEnd: () => void;
}

/** At the bottom, when messages didn't load or the newest ones aren't there. */
export const HistoryBar = ({ history, returnId, onRetry, onReturn, onGoToEnd }: HistoryBarProps) => {
  if (history.hasFailed) {
    return <MessagesErrorBar onClick={onRetry} />;
  }

  if (!history.isLoaded || !history.hasMoreAfter) {
    return null;
  }

  return returnId ? (
    <JumpToPresentBar type={JumpToPresentBarTypes.REPLY} onClick={() => onReturn(returnId)} />
  ) : (
    <JumpToPresentBar onClick={onGoToEnd} />
  );
};
