import { intl, t } from '@discord/i18n';
import { Clickable, getGuildIconURL, GuildIcon, Heading, Mask, MaskIDs, OverflowTooltipText, Text } from 'discord-mana';
import { isDiscoverable } from '@/features/expression-sources/lib/isDiscoverable';
import { visitGuild } from '@/features/expression-sources/lib/openGuild';
import type { ExpressionGuild } from '@/features/expression-sources/lib/types';
import { ServerBadge } from '@/features/guilds/components/ServerBadge';
import styles from './SourceGuild.module.css';

const ICON_SIZE = 32;

export interface SourceGuildProps {
  guild: ExpressionGuild;
  isJoined: boolean;

  /** There's a button to join it already. */
  hasJoinButton: boolean;

  onClose: () => void;
}

/** The server an emoji or a sticker is from. A click goes there, when that's possible. */
export const SourceGuild = ({ guild, isJoined, hasJoinButton, onClose }: SourceGuildProps) => {
  const { id, name, icon, features, approximate_presence_count: onlineCount } = guild;
  const canVisit = isJoined || isDiscoverable(guild);
  const iconUrl = canVisit ? getGuildIconURL({ id, icon, size: ICON_SIZE, canAnimate: true }) : null;

  const visit = () => {
    onClose();
    void visitGuild(id);
  };

  const title = (
    <Heading variant="heading-sm/semibold">
      <OverflowTooltipText>{name}</OverflowTooltipText>
    </Heading>
  );

  const renderDetails = () => {
    if (!isDiscoverable(guild) || onlineCount == null) {
      return <Text variant="body-xs/normal">{intl.string(t.EMOJI_POPOUT_PRIVATE_SERVER)}</Text>;
    }

    return (
      <>
        <Text variant="body-xs/normal">
          {intl.format(t.INSTANT_INVITE_GUILD_MEMBERS_ONLINE, { membersOnline: onlineCount })}
        </Text>

        <div className={styles.dot} />

        {isJoined || hasJoinButton ? (
          <Text variant="body-xs/normal">{intl.string(t.EMOJI_POPOUT_PUBLIC_SERVER)}</Text>
        ) : (
          <Clickable className={styles.join} onClick={visit}>
            <Text variant="body-xs/normal" color="text-link">
              {intl.string(t.NUF_JOIN_SERVER_BUTTON)}
            </Text>
          </Clickable>
        )}
      </>
    );
  };

  return (
    <div className={styles.guild}>
      <Mask mask={MaskIDs.SQUIRCLE} width={ICON_SIZE} height={ICON_SIZE}>
        {iconUrl ? (
          <Clickable aria-label={name} onClick={visit}>
            <img className={styles.icon} src={iconUrl} alt="" />
          </Clickable>
        ) : (
          <GuildIcon guild={guild} size="Small" className={styles.icon} />
        )}
      </Mask>

      <div className={styles.texts}>
        <div className={styles.title}>
          <ServerBadge features={features} className={styles.badge} />

          {canVisit ? (
            <Clickable className={styles.name} onClick={visit}>
              {title}
            </Clickable>
          ) : (
            title
          )}
        </div>

        <div className={styles.details}>{renderDetails()}</div>
      </div>
    </div>
  );
};
