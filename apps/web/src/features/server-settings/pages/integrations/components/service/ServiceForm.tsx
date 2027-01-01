import { Permissions, type Guild, type Integration } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { IntegrationExpireBehavior } from 'discord-api-types/v10';
import {
  Anchor,
  Button,
  Checkbox,
  Divider,
  formatCalendarTime,
  Heading,
  IconButton,
  RefreshIcon,
  Select,
  Text,
  Tooltip,
} from 'discord-mana';
import { disableService } from '@/features/server-settings/pages/integrations/lib/disableService';
import { integrationDraft, toIntegrationValues } from '@/features/server-settings/pages/integrations/lib/drafts';
import { SERVICES, type ServiceType } from '@/features/server-settings/pages/integrations/lib/services';
import { openRole } from '@/features/server-settings/pages/roles/lib/openRole';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { getEmojiURL } from '@/shared/lib/cdn';
import { client } from '@/shared/lib/client';
import { getUserTag } from '@/shared/lib/names';
import styles from './ServiceForm.module.css';

const TEXTS = {
  twitch: {
    expireBehavior: t.FORM_LABEL_SUB_EXPIRE_BEHAVIOR,
    synced: t.FORM_LABEL_SYNCED_SUBS,
    count: t.NUM_SUBSCRIBERS,
  },

  youtube: {
    expireBehavior: t.FORM_LABEL_MEMBERSHIP_EXPIRE_BEHAVIOR,
    synced: t.FORM_LABEL_SYNCED_MEMBERS,
    count: t.NUM_MEMBERS,
  },
};

const GRACE_PERIODS = [1, 3, 7, 14, 30];

const getBehaviorOptions = () => [
  { id: 'remove-role', value: IntegrationExpireBehavior.RemoveRole, label: intl.string(t.REMOVE_SYNCED_ROLE) },
  { id: 'kick', value: IntegrationExpireBehavior.Kick, label: intl.string(t.KICK_FROM_SERVER) },
];

const getGracePeriodOptions = () => {
  return GRACE_PERIODS.map((days) => ({
    id: String(days),
    value: days,
    label: intl.formatToPlainString(t.N_DAYS, { days }),
  }));
};

interface ServiceFormProps {
  guild: Guild;
  integration: Integration;
  type: ServiceType;
}

const getSyncText = ({ revoked, user, synced_at: syncedAt }: Integration, type: ServiceType) => {
  return revoked
    ? intl.formatToPlainString(t.SYNC_REVOKED, {
        user: user ? getUserTag(user) : '',
        platformName: intl.string(SERVICES[type].name),
      })
    : intl.formatToPlainString(t.INTEGRATIONS_LAST_SYNC, { datetime: formatCalendarTime(new Date(syncedAt ?? 0)) });
};

const SyncInfo = ({ guild, integration, type }: ServiceFormProps) => {
  const role = guild.roles[integration.role_id ?? ''];
  const { synced, count } = TEXTS[type];

  return (
    <div className={styles.row}>
      <div>
        <Heading variant="heading-sm/semibold" className={styles.title}>
          {intl.string(t.FORM_LABEL_SYNCED_ROLE)}
        </Heading>

        <Text variant="body-sm/normal" color="text-strong" className={styles.role}>
          {role ? <Anchor onClick={() => openRole(role.id)}>{role.name}</Anchor> : intl.string(t.NONE)}
        </Text>
      </div>

      <div>
        <Heading variant="heading-xs/semibold" className={styles.title}>
          {intl.string(synced)}
        </Heading>

        <div className={styles.sync}>
          <div>
            <Text variant="body-sm/normal" color="text-strong">
              {intl.formatToPlainString(count, { subscribers: integration.subscriber_count ?? 0 })}
            </Text>

            <Text variant="body-xs/normal" color="text-default">
              {getSyncText(integration, type)}
            </Text>
          </div>

          {integration.syncing ? (
            <IconButton size="sm" variant="primary" icon={RefreshIcon} aria-label={intl.string(t.SYNC)} disabled />
          ) : (
            <Button
              size="sm"
              variant="primary"
              text={intl.string(t.SYNC)}
              disabled={integration.revoked}
              onClick={() => void client.integrations.sync(guild.id, integration.id).catch(() => {})}
            />
          )}
        </div>
      </div>
    </div>
  );
};

const SyncedEmojis = ({ guild, integration }: Pick<ServiceFormProps, 'guild' | 'integration'>) => {
  const roleIds = Object.values(guild.roles).flatMap(({ id, tags }) => {
    return tags?.integration_id === integration.id ? [id] : [];
  });

  const emojis = guild.emojis
    .filter((emoji) => emoji.roles?.some((id) => roleIds.includes(id)))
    .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));

  return (
    <div className={styles.emojis}>
      {emojis.map((emoji) => (
        <Tooltip key={emoji.id} text={emoji.name ?? ''}>
          <img
            src={getEmojiURL({ id: emoji.id, animated: emoji.animated ?? false })}
            alt={intl.formatToPlainString(t.IMG_ALT_EMOJI, { name: emoji.name ?? '' })}
            draggable={false}
            className={styles.emoji}
          />
        </Tooltip>
      ))}
    </div>
  );
};

/** Who's synced with a channel, and what happens when someone's subscription ends. */
export const ServiceForm = ({ guild, integration, type }: ServiceFormProps) => {
  const values = integrationDraft.useValues(toIntegrationValues(integration));
  const canKick = useGuildPermissions(guild.id).can(Permissions.KickMembers);
  const isSyncing = integration.syncing ?? false;
  const behaviorLabel = intl.string(TEXTS[type].expireBehavior);

  return (
    <div className={styles.form}>
      <Divider className={styles.first} />
      <SyncInfo guild={guild} integration={integration} type={type} />
      <Divider className={styles.divider} />

      <div className={styles.row}>
        <Select
          selectionMode="single"
          label={behaviorLabel}
          placeholder={behaviorLabel}
          options={getBehaviorOptions()}
          value={values.expire_behavior}
          disabled={isSyncing}
          onSelectionChange={(behavior) => behavior !== null && integrationDraft.change({ expire_behavior: behavior })}
        />

        <Select
          selectionMode="single"
          label={intl.string(t.FORM_LABEL_EXPIRE_GRACE_PERIOD)}
          placeholder={intl.string(t.FORM_LABEL_EXPIRE_GRACE_PERIOD)}
          maxOptionsVisible={5}
          options={getGracePeriodOptions()}
          value={values.expire_grace_period}
          disabled={isSyncing}
          onSelectionChange={(days) => days !== null && integrationDraft.change({ expire_grace_period: days })}
        />
      </div>

      {!canKick && values.expire_behavior === IntegrationExpireBehavior.Kick && (
        <Text variant="body-sm/normal" color="text-feedback-critical" className={styles.warning}>
          {intl.string(t.INTEGRATION_MISSING_KICK_PERMISSIONS)}
        </Text>
      )}

      {type === 'twitch' && (
        <>
          <div className={styles.emojiSetting}>
            <Checkbox
              checked={values.enable_emoticons}
              disabled={isSyncing}
              label={intl.string(t.ENABLE_TWITCH_EMOJI_SYNC)}
              onChange={(isEnabled) => integrationDraft.change({ enable_emoticons: isEnabled })}
            />
          </div>

          {integration.enable_emoticons && <SyncedEmojis guild={guild} integration={integration} />}
        </>
      )}

      <Divider className={styles.last} />

      <Button
        size="sm"
        variant="critical-secondary"
        text={intl.string(t.INTEGRATIONS_DISABLE)}
        onClick={() => disableService(guild, integration, canKick)}
      />
    </div>
  );
};
