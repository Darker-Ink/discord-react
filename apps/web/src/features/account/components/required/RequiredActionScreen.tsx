import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, closeModal, Heading, Stack, Text, useFocusLock, VerificationLayer } from 'discord-mana';
import { useEffect, useRef } from 'react';
import type { VerificationWay } from '@/features/account/lib/requiredActions';
import { accountModals } from '@/features/account/modals';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { helpArticle, getSupportRequestURL } from '@/shared/lib/helpArticle';
import { useEmailAfterPhone } from '@/features/account/hooks/useEmailAfterPhone';
import styles from './RequiredActionScreen.module.css';

const EMAIL_KEY = 'required-email';
const PHONE_KEY = 'required-phone';

const BUTTON_TEXTS = {
  email: t.VERIFY_BY_EMAIL,
  phone: t.START_PHONE_VERIFICATION_BUTTON,
  reverifyEmail: t.START_EMAIL_REVERIFICATION_BUTTON,
  reverifyPhone: t.START_PHONE_REVERIFICATION_BUTTON,
};

/** These have to be above the screen, which is above all other modals. */
const LAYER = { Layer: VerificationLayer };

const openPhone = () => {
  void accountModals.addPhone.open({ reason: 'user_action_required' }, { ...LAYER, modalKey: PHONE_KEY });
};

interface RequiredActionScreenProps {
  /** What the user can do about it. */
  ways: VerificationWay[];
}

/** Covers everything until the account is verified. */
export const RequiredActionScreen = ({ ways }: RequiredActionScreenProps) => {
  const user = useCurrentUser();
  const isVerified = user?.verified;
  const screenRef = useRef<HTMLElement>(null);

  const openEmail = () => {
    void accountModals.verifyEmail.open({ email: user?.email }, { ...LAYER, modalKey: EMAIL_KEY });
  };

  useFocusLock(screenRef);
  useEmailAfterPhone(ways, openEmail);

  useEffect(() => {
    if (isVerified) {
      closeModal(EMAIL_KEY);
    }
  }, [isVerified]);

  useEffect(
    () => () => {
      closeModal(EMAIL_KEY);
      closeModal(PHONE_KEY);
    },
    [],
  );

  return (
    <VerificationLayer>
      <main ref={screenRef} className={styles.screen} tabIndex={-1}>
        <Stack className={styles.content} gap={16} align="center" fullWidth={false}>
          <Stack className={styles.text} gap={4} align="center">
            <Heading variant="heading-xl/medium">{intl.string(t.VERIFICATION_TITLE)}</Heading>

            <Text variant="body-md/normal">
              {intl.format(t.VERIFICATION_BODY_WITH_HELP_LINK_V2, {
                helpCenterURL: helpArticle(HelpArticle.Verification),
              })}
            </Text>
          </Stack>

          {ways.map((way) => (
            <Button
              key={way}
              text={intl.string(BUTTON_TEXTS[way])}
              onClick={way === 'phone' || way === 'reverifyPhone' ? openPhone : openEmail}
            />
          ))}
        </Stack>

        <Stack gap={8} align="center">
          <Text className={styles.footer} variant="body-sm/normal">
            {intl.string(t.VERIFICATION_FOOTER)}
          </Text>

          <Stack direction="horizontal" gap={8} align="center" justify="center">
            <Text className={styles.footer} variant="body-sm/semibold">
              {intl.format(t.VERIFICATION_FOOTER_SUPPORT, { supportURL: getSupportRequestURL() })}
            </Text>

            <span className={styles.bullet}>•</span>

            <Text className={styles.footer} variant="body-sm/semibold">
              {intl.format(t.VERIFICATION_FOOTER_LOGOUT, {
                logoutOnClick: () => void accountModals.logOut.open({}, LAYER),
              })}
            </Text>
          </Stack>
        </Stack>
      </main>
    </VerificationLayer>
  );
};
