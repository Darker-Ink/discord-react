import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { AccessSummary, useAuthorize, type AuthorizeResult } from '@/features/apps';
import type { PlatformLink } from '@/features/two-way-link/lib/types';
import { LinkSlide } from './LinkSlide';
import styles from './ConsentSlide.module.css';

interface ConsentSlideProps {
  link: PlatformLink;
  onAnswer: (result: AuthorizeResult) => void;
  onClose: () => void;
}

const noop = () => {};

/** Asks whether the platform's app may have access to Discord. */
export const ConsentSlide = ({ link, onAnswer, onClose }: ConsentSlideProps) => {
  const authorize = useAuthorize({ request: link.request, onAnswer, onClose: noop });

  return (
    <LinkSlide
      step={2}
      className={styles.content}
      onClose={onClose}
      footer={
        <Button
          text={intl.string(t.AUTHORIZE_AND_CONTINUE)}
          loading={authorize.isPending}
          onClick={() => void authorize.answer(true)}
        />
      }
    >
      <AccessSummary authorize={authorize} />
    </LinkSlide>
  );
};
