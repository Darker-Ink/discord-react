import { ClientGuildFeature, type GuildJoinRequest, type GuildSummary } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Heading, HourglassIcon, ListViewIcon, Text, XSmallBoldIcon, type IconProps } from 'discord-mana';
import { type ComponentType, type ReactNode } from 'react';
import { navigate } from 'wouter/use-browser-location';
import { guildModals } from '@/features/guilds';
import { openJoinForm } from '@/features/previews';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './ApplicationCard.module.css';

interface CardProps {
  Icon: ComponentType<IconProps>;
  title: string;
  note?: ReactNode;

  /** The buttons. */
  children: ReactNode;
}

const Card = ({ Icon, title, note, children }: CardProps) => (
  <div className={styles.card}>
    <div className={styles.icon}>
      <Icon size="md" color="var(--interactive-text-active)" />
    </div>

    <div className={styles.text}>
      <Heading variant="heading-lg/semibold" color="text-strong">
        {title}
      </Heading>

      {note && (
        <Text variant="body-md/medium" color="text-default">
          {note}
        </Text>
      )}
    </div>

    {children}
  </div>
);

interface ApplicationCardProps {
  request: GuildJoinRequest;

  /** Unknown until the names of the servers have loaded. */
  guild: GuildSummary | undefined;
}

const leavePage = () => navigate(getChannelPath(null));

const WaitingCard = ({ request, guild }: ApplicationCardProps) => {
  const { guild_id: guildId } = request;

  return (
    <Card
      Icon={HourglassIcon}
      title={
        guild
          ? intl.formatToPlainString(t.MEMBER_VERIFICATION_APPLICATION_CONFIRMATION_TITLE_WITH_GUILD_NAME, {
              guildName: guild.name,
            })
          : intl.string(t.MEMBER_VERIFICATION_APPLICATION_CONFIRMATION_TITLE)
      }
      note={intl.string(t.MEMBER_VERIFICATION_APPLICATION_CONFIRMATION_SUBTITLE)}
    >
      <Button
        fullWidth
        variant="critical-primary"
        text={intl.string(t.MEMBER_VERIFICATION_APPLICATION_WITHDRAW)}
        onClick={() => {
          void guildModals.withdrawApplication.open({
            guild: { id: guildId, name: guild?.name ?? '' },
            onWithdrawn: leavePage,
          });
        }}
      />
    </Card>
  );
};

const RejectedCard = ({ request, guild }: ApplicationCardProps) => {
  const { guild_id: guildId, rejection_reason: reason } = request;
  const canReapply = guild?.features?.includes(ClientGuildFeature.ManualApproval) ?? false;

  const reapply = async () => {
    await client.joining.restartRequest(guildId);
    await openJoinForm(guildId);
  };

  const withdraw = () => {
    if (canReapply) {
      void guildModals.withdrawApplication.open({
        guild: { id: guildId, name: guild?.name ?? '' },
        onWithdrawn: leavePage,
      });
    } else {
      void client.joining.withdrawRequest(guildId).catch(() => undefined);
      leavePage();
    }
  };

  return (
    <Card
      Icon={XSmallBoldIcon}
      title={
        guild
          ? intl.formatToPlainString(t.MEMBER_VERIFICATION_APPLICATION_REJECTED_TITLE_WITH_GUILD_NAME, {
              guildName: guild.name,
            })
          : intl.string(t.MEMBER_VERIFICATION_APPLICATION_REJECTED_TITLE)
      }
      note={
        reason && (
          <>
            <span className={styles.label}>{intl.string(t.MEMBER_VERIFICATION_APPLICATION_REJECTED_REASON)}</span>
            <span>{reason}</span>
          </>
        )
      }
    >
      <div className={styles.row}>
        {canReapply && (
          <Button
            fullWidth
            variant="secondary"
            text={intl.string(t.MEMBER_VERIFICATION_APPLICATION_REAPPLY)}
            onClick={() => void reapply().catch(() => undefined)}
          />
        )}

        <Button
          fullWidth
          variant="critical-primary"
          text={intl.string(t.MEMBER_VERIFICATION_APPLICATION_WITHDRAW)}
          onClick={withdraw}
        />
      </div>
    </Card>
  );
};

const UnfinishedCard = ({ request, guild }: ApplicationCardProps) => {
  const { guild_id: guildId } = request;

  return (
    <Card
      Icon={ListViewIcon}
      title={
        guild
          ? intl.formatToPlainString(t.MEMBER_VERIFICATION_APPLICATION_INCOMPLETE_TITLE_WITH_GUILD, {
              guildName: guild.name,
            })
          : intl.string(t.MEMBER_VERIFICATION_APPLICATION_INCOMPLETE_TITLE)
      }
    >
      <div className={styles.column}>
        <Button
          fullWidth
          variant="secondary"
          text={intl.string(t.MEMBER_VERIFICATION_OPEN_APPLICATION)}
          onClick={() => void openJoinForm(guildId)}
        />

        <Button
          fullWidth
          variant="critical-primary"
          text={intl.string(t.MEMBER_VERIFICATION_DISCARD_APPLICATION)}
          onClick={() => void guildModals.discardApplication.open({ guildId, onWithdrawn: leavePage })}
        />
      </div>
    </Card>
  );
};

/** What the user can do about their application. */
export const ApplicationCard = (props: ApplicationCardProps) => {
  switch (props.request.application_status) {
    case 'SUBMITTED':
      return <WaitingCard {...props} />;

    case 'REJECTED':
      return <RejectedCard {...props} />;

    default:
      return <UnfinishedCard {...props} />;
  }
};
