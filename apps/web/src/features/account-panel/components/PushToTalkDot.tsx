import { isSpeaking } from '@discord/core';
import clsx from 'clsx';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import styles from './PushToTalkDot.module.css';

/** Green while the user holds their key. */
export const PushToTalkDot = () => {
  const userId = useCurrentUser()?.id ?? '';
  const isHeard = useClientStore('speaking', (speaking) => isSpeaking(speaking, userId));

  return <div className={clsx(styles.dot, isHeard && styles.heard)} />;
};
