import clsx from 'clsx';
import { Heading, Markdown, Modal, markupStyles, type ModalRenderProps } from 'discord-mana';
import { parseChangelog, type Changelog } from '@/features/account/lib/changelog';
import styles from './WhatsNewModal.module.css';

export interface WhatsNewModalProps extends ModalRenderProps {
  changelog: Changelog;
}

/** Without a time zone, or the day before shows west of London. */
const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });

export const WhatsNewModal = ({ changelog, ...props }: WhatsNewModalProps) => {
  const { date, image, video, body } = changelog;

  return (
    <Modal {...props} title="What's New" subtitle={formatDate(date)}>
      {video ? (
        <video className={styles.media} src={video} poster={image} autoPlay loop muted playsInline />
      ) : (
        image && <img className={styles.media} src={image} alt="" />
      )}

      {parseChangelog(body).map(({ title, kind, text }, index) => (
        <section key={index}>
          {title && (
            <Heading className={clsx(styles.title, kind && styles[kind])} variant="heading-md/semibold" color="none">
              {title}
            </Heading>
          )}

          <div className={clsx(markupStyles.markup, styles.text)}>
            <Markdown content={text} />
          </div>
        </section>
      ))}
    </Modal>
  );
};
