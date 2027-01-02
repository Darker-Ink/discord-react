import type { StudentHubInfo } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  ChevronSmallRightIcon,
  Clickable,
  GuildIcon,
  Heading,
  Modal,
  SearchBar,
  Spinner,
  Text,
  type ModalRenderProps,
} from 'discord-mana';
import { useState } from 'react';
import { errorMessage } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';
import styles from './SelectHubStep.module.css';

interface SelectHubStepProps extends ModalRenderProps {
  email: string;
  hubs: StudentHubInfo[];
  onSend: (hubId: string) => void;
  onWaitlist: () => void;
}

/** For addresses that several schools have. */
export const SelectHubStep = ({ email, hubs, onSend, onWaitlist, ...props }: SelectHubStepProps) => {
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string>();
  const [sendingId, setSendingId] = useState<string>();
  const found = hubs.filter(({ name }) => isFuzzyMatch(query, name));

  const select = async (hubId: string) => {
    setError(undefined);
    setSendingId(hubId);

    try {
      await client.studentHubs.sendCode(email, hubId);
      onSend(hubId);
    } catch (caught) {
      setError(errorMessage(caught));
      setSendingId(undefined);
    }
  };

  return (
    <Modal
      {...props}
      title={intl.string(t.HUB_EMAIL_CONNECTION_GUILD_SELECT_HEADER)}
      subtitle={intl.format(t.HUB_EMAIL_CONNECTION_GUILD_SELECT_SUBHEADER, { onJoinWaitlist: onWaitlist })}
      input={
        <>
          <SearchBar
            query={query}
            placeholder={intl.string(t.SEARCH)}
            aria-label={intl.string(t.SEARCH)}
            onChange={setQuery}
            onClear={() => setQuery('')}
          />

          {error && (
            <Text variant="body-xs/normal" color="text-feedback-critical">
              {error}
            </Text>
          )}
        </>
      }
      actions={[]}
    >
      {found.length > 0 ? (
        <div className={styles.hubs}>
          {found.map((hub) => (
            <Clickable key={hub.id} className={styles.hub} onClick={() => void select(hub.id)}>
              <GuildIcon guild={hub} size="Medium" />

              <Text className={styles.name} variant="body-md/semibold">
                {hub.name}
              </Text>

              {sendingId === hub.id ? (
                <Spinner type={Spinner.Type.PULSING_ELLIPSIS} />
              ) : (
                <ChevronSmallRightIcon className={styles.arrow} size="sm" color="currentColor" />
              )}
            </Clickable>
          ))}
        </div>
      ) : (
        <div className={styles.nothing}>
          <Heading className={styles.title} variant="heading-xl/semibold">
            {intl.string(t.HUB_EMAIL_CONNECTION_GUILD_SELECT_NO_RESULTS_HEADER)}
          </Heading>

          <Text variant="body-md/normal">
            {intl.format(t.HUB_EMAIL_CONNECTION_GUILD_SELECT_NO_RESULTS_SUBHEADER, { onJoinWaitlist: onWaitlist })}
          </Text>
        </div>
      )}
    </Modal>
  );
};
