import clsx from 'clsx';
import { intl, t } from '@discord-react/intl';
import { Heading, Markdown, Modal, type ModalRenderProps } from 'discord-mana';
import { parseChangelog, type Changelog } from '@/features/account/lib/changelog';
import { SocialLinks } from './SocialLinks';
import styles from './WhatsNewModal.module.css';

export interface WhatsNewModalProps extends ModalRenderProps {
  changelog: Changelog;
}

/** Without a time zone, or the day before shows west of London. */
const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });

export const WhatsNewModal = ({ changelog, ...props }: WhatsNewModalProps) => {
  const { date, image, video, body } = changelog;

  return (
    <Modal
      {...props}
      title={intl.string(t.WHATS_NEW)}
      subtitle={formatDate(date)}
      actions={[]}
      actionBarInput={<SocialLinks />}
    >
      <div className={styles.content} tabIndex={0} role="region" aria-label={intl.string(t.CHANGELOG_CONTENT_LABEL)}>
        {video ? (
          <video className={styles.media} src={video} poster={image} autoPlay loop muted playsInline />
        ) : (
          image && <img className={styles.media} src={image} alt="" />
        )}

        {parseChangelog(body).map(({ title, kind, text }, index) => (
          <section key={index}>
            {title && (
              <Heading className={clsx(styles.title, kind && styles[kind])} variant="heading-sm/semibold">
                {title}
              </Heading>
            )}

            <div className={styles.text}>
              <Markdown content={text} />
            </div>
          </section>
        ))}
      </div>
    </Modal>
  );
};
