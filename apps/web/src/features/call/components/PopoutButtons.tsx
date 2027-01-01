import { isTextBased, isVocal, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { PinUprightIcon, PinUprightSlashIcon, WindowLaunchIcon } from 'discord-mana';
import { useLocation } from 'wouter';
import { CALL_WINDOW, closeCallPopout, useIsCallPoppedOut, useIsInPopout } from '@/features/call/lib/callWindows';
import { openCallPopout } from '@/features/call/lib/openPopouts';
import { setPopoutWindowOnTop, usePopoutWindow } from '@/features/popout-windows';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useFullScreen } from '@/shared/hooks/useFullScreen';
import { getRecentChannels } from '@/shared/lib/recentChannels';
import { getChannelPath } from '@/shared/lib/routes';
import { CallButton } from './CallButton';
import styles from './PopoutButtons.module.css';

const OnTopButton = () => {
  const { isOnTop = false } = usePopoutWindow(CALL_WINDOW) ?? {};

  return (
    <CallButton
      label={intl.string(isOnTop ? t.POPOUT_REMOVE_FROM_TOP : t.POPOUT_STAY_ON_TOP)}
      Icon={isOnTop ? PinUprightSlashIcon : PinUprightIcon}
      onClick={() => setPopoutWindowOnTop(CALL_WINDOW, !isOnTop)}
    />
  );
};

/** What the app shows while the call is in its own window: the text channel that was open last. */
const useTextChannelId = (guildId: string | null) => {
  const channels = useChannelGroups(guildId).flatMap((group) => group.channels);
  const textIds = channels.filter((channel) => isTextBased(channel) && !isVocal(channel)).map(({ id }) => id);

  return () => getRecentChannels().find((id) => textIds.includes(id)) ?? textIds[0];
};

/** Moves the call to its own window and back. */
export const PopoutButtons = ({ channel }: { channel: Channel }) => {
  const guildId = channel.guild_id ?? null;
  const isPoppedOut = useIsCallPoppedOut();
  const isInPopout = useIsInPopout();
  const getTextChannelId = useTextChannelId(guildId);
  const [, navigate] = useLocation();
  const { isFullScreen } = useFullScreen();

  // A window that's full screen can't be left for another one.
  if (isFullScreen && (isInPopout || !isPoppedOut)) {
    return null;
  }

  const popOut = () => {
    const textChannelId = guildId && getTextChannelId();

    openCallPopout(channel);

    if (textChannelId) {
      navigate(getChannelPath(guildId, textChannelId));
    }
  };

  return (
    <>
      {isInPopout && window.desktop && <OnTopButton />}

      <CallButton
        label={intl.string(isPoppedOut ? t.POPOUT_RETURN : t.POPOUT_PLAYER)}
        onClick={isPoppedOut ? closeCallPopout : popOut}
      >
        <WindowLaunchIcon className={isPoppedOut ? styles.back : undefined} size="md" color="currentColor" />
      </CallButton>
    </>
  );
};
