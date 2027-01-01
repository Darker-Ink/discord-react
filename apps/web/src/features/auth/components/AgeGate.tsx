import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Heading, LinkExternalSmallIcon, Text } from 'discord-mana';
import { useEffect } from 'react';
import { useStore } from 'zustand';
import { loadLocationMetadata, locationStore } from '@/features/auth/lib/locationMetadata';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './AgeGate.module.css';
import { AuthBox } from './AuthBox';

export const AgeGate = () => {
  const minimumAge = useStore(locationStore, ({ metadata }) => metadata?.minimum_age);

  const underageMessage =
    minimumAge === undefined
      ? intl.string(t.AGE_GATE_UNDERAGE_BODY_UNKNOWN_MIN_AGE_REG_MESSAGE)
      : intl.formatToPlainString(t.AGE_GATE_UNDERAGE_BODY_MIN_AGE_REG_MESSAGE, { minAge: minimumAge });

  useEffect(loadLocationMetadata, []);

  return (
    <AuthBox>
      <Heading className={styles.title} variant="heading-xl/semibold" color="text-strong">
        {intl.string(t.AGE_GATE_UNDERAGE_HEADER)}
      </Heading>

      <Text className={styles.description} variant="body-md/normal" color="text-default">
        {intl.format(t.AGE_GATE_UNDERAGE_BODY_NO_LINK, { underageMessage })}
      </Text>

      <Button
        text={intl.string(t.LEARN_MORE)}
        icon={LinkExternalSmallIcon}
        iconPosition="end"
        onClick={() => window.open(helpArticle(HelpArticle.Birthday), '_blank', 'noopener')}
      />
    </AuthBox>
  );
};
