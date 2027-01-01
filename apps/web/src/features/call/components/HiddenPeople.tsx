import { intl, t } from '@discord/i18n';
import { Button, Heading } from 'discord-mana';
import { setVideoOnly } from '@/features/call/lib/callScreens';
import styles from './HiddenPeople.module.css';

const LIGHTS = ['startDark', 'startLight', 'endDark', 'endLight', 'middle'];

/** Nobody has a camera on, and the user only wants to see who does. */
export const HiddenPeople = ({ channelId }: { channelId: string }) => (
  <div className={styles.screen}>
    <div className={styles.lights} aria-hidden>
      {LIGHTS.map((light) => (
        <div key={light} className={styles[light]} />
      ))}
    </div>

    <div className={styles.content}>
      <Heading variant="heading-lg/medium">{intl.format(t.STREAM_PARTICIPANTS_HIDDEN_REFRESHED, {})}</Heading>

      <Button
        variant="secondary"
        size="md"
        text={intl.string(t.STREAM_SHOW_ALL_PARTICIPANTS)}
        onClick={() => setVideoOnly(channelId, false)}
      />
    </div>
  </div>
);
