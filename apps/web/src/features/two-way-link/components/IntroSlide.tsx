import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import { Fragment } from 'react';
import type { Benefit, PlatformLink } from '@/features/two-way-link/lib/types';
import { LinkSlide } from './LinkSlide';
import styles from './IntroSlide.module.css';

const BenefitRow = ({ icon: Icon, label, hint }: Benefit) => (
  <div className={styles.benefit}>
    <div className={styles.icon}>
      <Icon size="md" color="currentColor" />
    </div>

    <div className={styles.text}>
      <Text variant="body-sm/medium" color="text-default">
        {label}
      </Text>

      {hint && (
        <Text variant="body-xs/normal" color="text-subtle">
          {hint}
        </Text>
      )}
    </div>
  </div>
);

interface IntroSlideProps {
  link: PlatformLink;

  /** The account is connected already, but the platform's app has no access. */
  isReconnecting: boolean;

  onNext: () => void;
  onClose: () => void;
}

export const IntroSlide = ({ link, isReconnecting, onNext, onClose }: IntroSlideProps) => {
  const { picture, title, reconnectTitle, body, benefits, helpURL } = link.getIntro();

  return (
    <LinkSlide
      picture={picture}
      title={isReconnecting && reconnectTitle ? reconnectTitle : title}
      hasScrollbarGutter
      onClose={onClose}
      footer={<Button text={intl.string(t.CONTINUE)} onClick={onNext} />}
    >
      <Text tag="p" variant="body-md/normal" color="text-default">
        {body}
      </Text>

      <div className={styles.benefits}>
        {benefits.map((benefit, index) => (
          <Fragment key={benefit.label}>
            {index > 0 && <div className={styles.divider} />}
            <BenefitRow {...benefit} />
          </Fragment>
        ))}
      </div>

      {helpURL && (
        <Text tag="p" variant="body-sm/normal" color="text-default">
          {intl.format(t.CONNECT_CONSOLE_LANDING_BODY_LEARN_MORE, { helpCenterLink: helpURL })}
        </Text>
      )}
    </LinkSlide>
  );
};
