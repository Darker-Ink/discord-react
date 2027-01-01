import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Avatar,
  ButtonColors,
  Heading,
  LegacyButton,
  LegacyModalFooter,
  ModalContent,
  ModalRoot,
  Text,
  closeAllModals,
  getDefaultAvatarURL,
  openModal,
  type ModalRenderProps,
} from 'discord-mana';
import { ignoreUser } from '@/features/users/lib/actions';
import { blockUser } from '@/features/users/lib/relationships';
import { RESTRICTIONS, type Restriction } from '@/features/users/lib/restrictions';
import { helpArticle } from '@/shared/lib/helpArticle';
import { getDisplayName, type Person } from '@/shared/lib/names';
import { ActionRow } from './ActionRow';
import styles from './RestrictUserModal.module.css';
import { RestrictionEffects } from './RestrictionEffects';

export interface RestrictUserModalProps extends ModalRenderProps {
  user: Person;

  /** Leaves out the offer to ignore them instead. */
  isIgnored?: boolean;
}

/** Explains what blocking or ignoring someone does. It can switch to the other one. */
const RestrictUserModal = ({
  user,
  isIgnored,
  restriction,
  transitionState,
  onClose,
}: RestrictUserModalProps & { restriction: Restriction }) => {
  const { icon: Icon, summary, buttonColor, alternative, ...texts } = RESTRICTIONS[restriction];
  const title = intl.formatToPlainString(texts.title, { username: getDisplayName(user) });

  /** Closes right away, and only says something when it didn't work. */
  const confirm = () => {
    void (restriction === 'block' ? blockUser(user) : ignoreUser(user));
    void onClose();
  };

  const switchToAlternative = () => {
    closeAllModals();
    openModal((props) => <RestrictUserModal {...props} user={user} restriction={alternative.restriction} />);
  };

  return (
    <ModalRoot role="alertdialog" transitionState={transitionState} aria-label={title}>
      <ModalContent className={styles.content}>
        <header className={styles.header}>
          <div className={styles.avatar}>
            <Avatar size="SIZE_56" src={getDefaultAvatarURL(user, 56)} aria-hidden />

            <div className={styles.icon}>
              <Icon size="md" />
            </div>
          </div>

          <div>
            <Heading variant="heading-xl/semibold" color="text-strong">
              {title}
            </Heading>

            <Text variant="body-md/medium" color="text-default">
              {intl.string(summary)}
            </Text>
          </div>
        </header>

        <RestrictionEffects restriction={restriction} />

        {!(restriction === 'block' && isIgnored) && (
          <div className={styles.alternative}>
            <Text variant="body-sm/semibold" color="text-default">
              {intl.string(alternative.heading)}
            </Text>

            <div className={styles.alternativeRow}>
              <ActionRow
                title={intl.string(alternative.title)}
                titleVariant="body-md/medium"
                description={intl.string(alternative.description)}
                buttonText={intl.string(alternative.buttonText)}
                onClick={switchToAlternative}
              />
            </div>

            <Text variant="body-sm/medium" className={styles.guide}>
              {intl.format(alternative.guide, { articleLink: helpArticle(HelpArticle.RestrictedUsers) })}
            </Text>
          </div>
        )}
      </ModalContent>

      <LegacyModalFooter>
        <LegacyButton autoFocus color={buttonColor} onClick={confirm}>
          {intl.string(texts.name)}
        </LegacyButton>

        <LegacyButton color={ButtonColors.PRIMARY} className={styles.cancel} onClick={onClose}>
          {intl.string(t.CANCEL)}
        </LegacyButton>
      </LegacyModalFooter>
    </ModalRoot>
  );
};

export const BlockModal = (props: RestrictUserModalProps) => <RestrictUserModal {...props} restriction="block" />;

export const IgnoreModal = (props: RestrictUserModalProps) => <RestrictUserModal {...props} restriction="ignore" />;
