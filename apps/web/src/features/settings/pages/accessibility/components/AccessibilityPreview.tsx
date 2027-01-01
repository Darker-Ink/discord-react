import { intl, t } from '@discord-react/intl';
import { Avatar, AvatarSizes, Button, getDefaultAvatarURL, Heading, HeadingLevel, ScrollerThin } from 'discord-mana';
import { useMemo } from 'react';
import { useMessageGroupSpacing } from '@/shared/hooks/useMessageGroupSpacing';
import { accountSetting } from '@/features/settings/lib/values';
import { createExampleMessages } from '@/features/settings/pages/accessibility/lib/exampleMessages';
import styles from './AccessibilityPreview.module.css';
import { ExampleMessage } from './ExampleMessage';

const AVATARS = [
  { status: 'idle', isMobile: false, discriminator: '2' },
  { status: 'dnd', isMobile: false, discriminator: '3' },
  { status: 'online', isMobile: true, discriminator: '4' },
] as const;

const showsReactions = accountSetting('renderReactions');

/** What the settings on the page change. It stays at the top. */
export const AccessibilityPreview = () => {
  const gap = useMessageGroupSpacing();
  const hasReactions = showsReactions.useValue();
  const messages = useMemo(() => createExampleMessages(hasReactions), [hasReactions]);

  return (
    <HeadingLevel>
      <section aria-label={intl.string(t.ACCESSIBILITY_PREVIEW)}>
        <Heading variant="body-md/medium" color="text-muted" className={styles.title}>
          {intl.string(t.ACCESSIBILITY_PREVIEW)}
        </Heading>

        <ScrollerThin className={styles.preview}>
          <ol
            className={styles.messages}
            style={{ gap }}
            aria-label={intl.string(t.ACCESSIBILITY_PREVIEW_MESSAGES_LABEL)}
          >
            {messages.map((message) => (
              <li key={message.id}>
                <ExampleMessage message={message} />
              </li>
            ))}
          </ol>

          <div className={styles.examples}>
            <div className={styles.avatars}>
              {AVATARS.map(({ status, isMobile, discriminator }) => (
                <Avatar
                  key={status}
                  status={status}
                  isMobile={isMobile}
                  size={AvatarSizes.SIZE_32}
                  src={getDefaultAvatarURL({ id: '', username: '', discriminator }, 32)}
                  aria-label={intl.string(t.ACCESSIBILITY_PREVIEW_AVATAR_LABEL)}
                />
              ))}
            </div>

            <Button size="sm" variant="primary" text={intl.string(t.ACCESSIBILITY_EXAMPLE_BUTTON_LABEL)} />
          </div>
        </ScrollerThin>
      </section>
    </HeadingLevel>
  );
};
