import { useTimeoutEnd } from '@/features/composer/hooks/useTimeoutEnd';
import { useChannel } from '@/shared/hooks/useEntities';
import styles from './Composer.module.css';
import { ComposerContent } from './ComposerContent';
import { TimeoutNotice } from './TimeoutNotice';

interface ComposerProps {
  channelId: string;

  /** Next to another channel. */
  isInPanel?: boolean;
}

/** The input under the messages, with the reply bar and who's typing. Says why when the user can't write here. */
export const Composer = ({ channelId, isInPanel }: ComposerProps) => {
  const channel = useChannel(channelId);
  const timeoutEnd = useTimeoutEnd(channel);

  if (!channel) {
    return null;
  }

  if (timeoutEnd) {
    return <TimeoutNotice end={timeoutEnd} />;
  }

  return (
    <div className={styles.composer}>
      <ComposerContent channel={channel} isInPanel={isInPanel} />
    </div>
  );
};
