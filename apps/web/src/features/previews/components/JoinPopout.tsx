import { intl, t } from '@discord/i18n';
import { Button, ButtonLooks, LegacyButton } from 'discord-mana';
import { useEffect } from 'react';
import notJoined from '@/features/previews/assets/not-joined.svg';
import { useIsPreviewing } from '@/features/previews/hooks/useIsPreviewing';
import { useJoining } from '@/features/previews/hooks/useJoining';
import { JOIN_SOURCES } from '@/features/previews/lib/sources';
import styles from './JoinPopout.module.css';
import { PreviewPopout } from './PreviewPopout';

const TITLES = {
  write: t.LURKER_MODE_POPOUT_CHAT_HEADER,
  react: t.LURKER_MODE_POPOUT_REACTIONS_HEADER,
};

interface JoinPopoutProps {
  guildId: string;

  /** What the user tried. */
  reason: keyof typeof TITLES;

  onClose: () => void;
}

/** Says that it's only for members, which the user can become right here. */
export const JoinPopout = ({ guildId, reason, onClose }: JoinPopoutProps) => {
  const isPreviewing = useIsPreviewing(guildId);
  const { isJoining, join } = useJoining(guildId, JOIN_SOURCES.composer);

  useEffect(() => {
    if (!isPreviewing) {
      onClose();
    }
  }, [isPreviewing, onClose]);

  return (
    <PreviewPopout
      image={notJoined}
      title={intl.string(TITLES[reason])}
      text={intl.string(t.LURKER_MODE_POPOUT_UPSELL_BODY)}
    >
      <Button variant="primary" text={intl.string(t.LURKER_MODE_POPOUT_JOIN)} loading={isJoining} onClick={join} />

      <LegacyButton look={ButtonLooks.BLANK} className={styles.cancel} onClick={onClose}>
        {intl.string(t.LURKER_MODE_POPOUT_CANCEL)}
      </LegacyButton>
    </PreviewPopout>
  );
};
