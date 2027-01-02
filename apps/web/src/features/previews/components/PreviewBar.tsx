import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ArrowSmallLeftIcon, ButtonColors, ButtonLooks, ButtonSizes, LegacyButton, Text } from 'discord-mana';
import { useIsPreviewing } from '@/features/previews/hooks/useIsPreviewing';
import { useJoining } from '@/features/previews/hooks/useJoining';
import { JOIN_SOURCES } from '@/features/previews/lib/sources';
import { useGuild } from '@/shared/hooks/useEntities';
import styles from './PreviewBar.module.css';

const Bar = ({ guildId, name }: { guildId: string; name: string }) => {
  const { isJoining, join } = useJoining(guildId, JOIN_SOURCES.bar);

  const buttonProps = {
    look: ButtonLooks.OUTLINED,
    color: ButtonColors.WHITE,
    size: ButtonSizes.NONE,
  };

  return (
    <div className={styles.bar}>
      <LegacyButton {...buttonProps} className={clsx(styles.button, styles.back)} onClick={() => window.history.back()}>
        <span className={styles.backLabel}>
          <ArrowSmallLeftIcon size="xs" color="currentColor" />
          {intl.string(t.BACK)}
        </span>
      </LegacyButton>

      <Text tag="span" variant="body-sm/normal" color="white">
        {intl.string(t.LURKER_MODE_NAG_BAR_HEADER)}
      </Text>

      <LegacyButton {...buttonProps} className={styles.button} submitting={isJoining} onClick={join}>
        {intl.format(t.LURKER_MODE_NAG_BAR_BUTTON, { guild: name })}
      </LegacyButton>
    </div>
  );
};

/** Over a server that the user only looks around in. */
export const PreviewBar = ({ guildId }: { guildId: string | null }) => {
  const guild = useGuild(guildId);
  const isPreviewing = useIsPreviewing(guildId);

  return guild && isPreviewing ? <Bar key={guild.id} guildId={guild.id} name={guild.name} /> : null;
};
