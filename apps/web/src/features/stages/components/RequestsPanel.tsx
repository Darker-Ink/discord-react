import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { HandRequestSpeakIcon, HeaderBar, ScrollerThin, StageIcon, Switch, Text, XSmallIcon } from 'discord-mana';
import { useEveryoneCanAsk } from '@/features/stages/hooks/useEveryoneCanAsk';
import { useStage } from '@/features/stages/hooks/useStage';
import { RequestRow } from './RequestRow';
import styles from './RequestsPanel.module.css';

interface RequestsPanelProps {
  channel: Channel;
  onClose: () => void;
}

/** Who'd like to speak on a stage, for moderators. */
export const RequestsPanel = ({ channel, onClose }: RequestsPanelProps) => {
  const { requests } = useStage(channel);
  const { isAllowed, canChange, setAllowed } = useEveryoneCanAsk(channel);

  return (
    <section className={styles.panel}>
      <HeaderBar
        className={styles.header}
        toolbar={<HeaderBar.Icon icon={XSmallIcon} tooltip={intl.string(t.CLOSE)} onClick={onClose} />}
      >
        <HeaderBar.Icon
          icon={HandRequestSpeakIcon}
          disabled
          aria-label={intl.string(t.REQUEST_TO_SPEAK_AREA_TITLE)}
        />

        <HeaderBar.Title>{intl.string(t.REQUEST_TO_SPEAK_AREA_TITLE)}</HeaderBar.Title>
      </HeaderBar>

      <ScrollerThin className={styles.content}>
        {canChange && (
          <div className={styles.toggle}>
            <Switch
              label={intl.string(t.MODERATOR_ALLOW_EVERYONE_RAISE_HAND)}
              checked={isAllowed}
              onChange={setAllowed}
            />
          </div>
        )}

        <Text className={styles.title} variant="body-xs/semibold" color="text-default">
          {requests.length > 0
            ? intl.formatToPlainString(t.REQUEST_TO_SPEAK_LIST_TITLE, { numHands: requests.length })
            : intl.string(t.REQUEST_TO_SPEAK_AREA_TITLE)}
        </Text>

        {requests.map((person) => (
          <RequestRow key={person.state.user_id} person={person} channel={channel} />
        ))}

        {requests.length === 0 && (
          <div className={styles.empty}>
            <div className={styles.artwork}>
              <StageIcon size="custom" width={32} height={32} color="currentColor" />
            </div>

            <Text className={styles.emptyTitle} variant="body-lg/semibold" color="text-strong">
              {intl.string(t.REQUEST_TO_SPEAK_EMPTY_LIST_TITLE)}
            </Text>

            <Text className={styles.emptyText} variant="body-sm/normal" color="text-default">
              {intl.string(t.REQUEST_TO_SPEAK_EMPTY_LIST_BODY)}
            </Text>
          </div>
        )}
      </ScrollerThin>
    </section>
  );
};
