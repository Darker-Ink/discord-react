import { intl, t } from '@discord/i18n';
import {
  ChatIcon,
  ImagesIcon,
  InlineNotice,
  LinkIcon,
  ShieldUserIcon,
  Spinner,
  SpinnerTypes,
  Text,
} from 'discord-mana';
import { InfoCard, InfoRow } from '@/features/mod-view/components/InfoRow';
import type { useMessageCounts } from '@/features/mod-view/hooks/useMessageCounts';
import { getMessageFilters, type MessageKind } from '@/features/mod-view/lib/messageFilters';
import { showModViewPage } from '@/features/mod-view/lib/modViews';
import { InfoSection } from './InfoSection';
import styles from './ServerActivity.module.css';

const ICON = { size: 'custom', width: 16, height: 16 } as const;

const MESSAGE_ROWS = [
  { kind: 'messages', name: t.MESSAGES, Icon: ChatIcon, color: 'currentColor' },
  { kind: 'links', name: t.QUICKSEARCH_LINKS, Icon: LinkIcon, color: undefined },
  { kind: 'media', name: t.QUICKSEARCH_MEDIA, Icon: ImagesIcon, color: undefined },
] as const;

/** A spinner until it's known. */
const Count = ({ count }: { count: number | undefined }) =>
  count === undefined ? (
    <Spinner type={SpinnerTypes.SPINNING_CIRCLE} className={styles.spinner} />
  ) : (
    <Text variant="body-sm/semibold" color="interactive-text-default">
      {intl.data.formatNumber(count)}
    </Text>
  );

interface ServerActivityProps extends Pick<ReturnType<typeof useMessageCounts>, 'counts'> {
  guildId: string;
  userId: string;
  onRetry: () => void;
  log: { count: number; isLoading: boolean; hasError: boolean };
}

/** What someone wrote, and what moderators did about them. */
export const ServerActivity = ({ guildId, userId, counts, onRetry, log }: ServerActivityProps) => {
  const openMessages = (kind: MessageKind) => {
    showModViewPage(guildId, { type: 'messages', filters: getMessageFilters(userId, kind) });
  };

  const renderLogCount = () =>
    log.hasError ? (
      <Text variant="body-sm/semibold" color="text-feedback-critical">
        {intl.string(t.GUILD_SETTINGS_LABEL_AUDIT_LOG_ERROR_TITLE)}
      </Text>
    ) : (
      <Count count={log.isLoading ? undefined : log.count} />
    );

  return (
    <InfoSection title={intl.string(t.GUILD_MEMBER_MOD_VIEW_GUILD_MESSAGE_ACTIVITY_TITLE)}>
      <div className={styles.activity}>
        {counts.status === 'failed' && (
          <InlineNotice
            type="critical"
            role="alert"
            message={intl.string(t.ERROR_OCCURRED_TRY_AGAIN)}
            action={{ text: intl.string(t.TRY_AGAIN), onClick: onRetry }}
          />
        )}

        <InfoCard>
          {counts.status !== 'failed' &&
            MESSAGE_ROWS.map(({ kind, name, Icon, color }) => {
              const count = counts.status === 'loaded' ? counts[kind] : undefined;

              return (
                <InfoRow
                  key={kind}
                  icon={<Icon {...ICON} color={color} />}
                  name={intl.string(name)}
                  weight="semibold"
                  value={<Count count={count} />}
                  onOpen={count ? () => openMessages(kind) : undefined}
                />
              );
            })}

          <InfoRow
            icon={<ShieldUserIcon {...ICON} />}
            name={intl.string(t.GUILD_SETTINGS_LABEL_AUDIT_LOG)}
            weight="semibold"
            value={renderLogCount()}
            onOpen={!log.isLoading && log.count > 0 ? () => showModViewPage(guildId, { type: 'log' }) : undefined}
          />
        </InfoCard>
      </div>
    </InfoSection>
  );
};
