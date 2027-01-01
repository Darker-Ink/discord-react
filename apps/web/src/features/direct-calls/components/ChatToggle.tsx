import { intl, t } from '@discord/i18n';
import { ChevronSmallDownIcon, ChevronSmallUpIcon } from 'discord-mana';
import { CallButton } from '@/features/call';
import { setChatHidden, useIsChatHidden } from '@/features/direct-calls/lib/callArea';
import { useFullScreen } from '@/shared/hooks/useFullScreen';

/** Covers the messages of a DM with its call, or shows them again. */
export const ChatToggle = ({ channelId }: { channelId: string }) => {
  const { isFullScreen, leaveFullScreen } = useFullScreen();
  const isCovered = useIsChatHidden(channelId) || isFullScreen;

  return (
    <CallButton
      label={intl.string(isCovered ? t.SHOW_CHAT : t.HIDE_CHAT)}
      Icon={isCovered ? ChevronSmallUpIcon : ChevronSmallDownIcon}
      onClick={() => {
        setChatHidden(channelId, !isCovered);

        if (isFullScreen) {
          leaveFullScreen();
        }
      }}
    />
  );
};
