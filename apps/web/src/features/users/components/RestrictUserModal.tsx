import { useState } from 'react';
import {
  Anchor,
  Avatar,
  ButtonColors,
  Heading,
  InlineNotice,
  LegacyButton,
  LegacyModalFooter,
  ModalContent,
  ModalRoot,
  Text,
  getDefaultAvatarURL,
  type ModalRenderProps,
} from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { RESTRICTIONS, type Restriction } from '@/features/users/lib/restrictions';
import { helpArticle } from '@/shared/lib/helpArticle';
import { getDisplayName, type Person } from '@/shared/lib/userNames';
import { ActionRow } from './ActionRow';
import styles from './RestrictUserModal.module.css';
import { RestrictionEffects } from './RestrictionEffects';

const GUIDE_ARTICLE = '28084948873623';

export interface RestrictUserModalProps extends ModalRenderProps {
  user: Person;

  /** Leaves out the offer to ignore them instead. */
  isIgnored?: boolean;
}

/** Explains what blocking or ignoring someone does. It can switch to the other one. */
const RestrictUserModal = ({
  user,
  isIgnored,
  initialRestriction,
  transitionState,
  onClose,
}: RestrictUserModalProps & { initialRestriction: Restriction }) => {
  const [restriction, setRestriction] = useState(initialRestriction);
  const { icon: Icon, name, summary, buttonColor, apply, alternative } = RESTRICTIONS[restriction];
  const { submit, isPending, error } = useSubmit(() => apply(user), onClose);

  const title = `${name} ${getDisplayName(user)}?`;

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
              {summary}
            </Text>
          </div>
        </header>

        <RestrictionEffects restriction={restriction} />

        {!(restriction === 'block' && isIgnored) && (
          <div className={styles.alternative}>
            <Text variant="body-sm/semibold" color="text-default">
              {alternative.heading}
            </Text>

            <div className={styles.alternativeRow}>
              <ActionRow
                title={alternative.title}
                titleVariant="body-md/medium"
                description={alternative.description}
                buttonText="View details"
                onClick={() => setRestriction(alternative.restriction)}
              />
            </div>

            <Text variant="body-sm/medium" className={styles.guide}>
              <Anchor href={helpArticle(GUIDE_ARTICLE)}>Explore feature guide</Anchor>
            </Text>
          </div>
        )}

        {error && <InlineNotice type="critical" role="alert" message={error} />}
      </ModalContent>

      <LegacyModalFooter>
        <LegacyButton autoFocus color={buttonColor} submitting={isPending} onClick={() => void submit()}>
          {name}
        </LegacyButton>

        <LegacyButton color={ButtonColors.PRIMARY} className={styles.cancel} onClick={onClose}>
          Cancel
        </LegacyButton>
      </LegacyModalFooter>
    </ModalRoot>
  );
};

export const BlockModal = (props: RestrictUserModalProps) => (
  <RestrictUserModal {...props} initialRestriction="block" />
);

export const IgnoreModal = (props: RestrictUserModalProps) => (
  <RestrictUserModal {...props} initialRestriction="ignore" />
);
