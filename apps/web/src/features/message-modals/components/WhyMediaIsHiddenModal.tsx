import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Modal, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { openLink } from '@/features/message-modals/lib/links';
import { helpArticle } from '@/shared/lib/helpArticle';

/** What the user can do about it: anything, nothing because they're too young, or show their age first. */
export type MediaAccess = 'adult' | 'teen' | 'ageCheck' | 'teenByAgeCheck';

interface WhyMediaIsHiddenModalProps extends ModalRenderProps {
  /** `adult` without this. */
  access?: MediaAccess;

  onOpenSettings: () => void;
  onAgeCheck?: () => void;

  /** Offers to say that the filter got this one wrong. */
  onMarkAsNotSensitive?: () => void;
}

const AGE_GROUPS_ARTICLE = '42178056096663';

const learnMore = () => openLink(helpArticle(HelpArticle.HiddenMedia));

const describe = (access: MediaAccess) => {
  switch (access) {
    case 'adult':
      return intl.format(t.OBSCURED_CONTENT_LEARN_MORE_DESCRIPTION_ADULT_V3, { handleOnHelpCenterHook: learnMore });

    case 'teen':
      return intl.string(t.OBSCURED_CONTENT_LEARN_MORE_DESCRIPTION_TEEN_V2);

    case 'ageCheck':
      return intl.string(t.OBSCURED_CONTENT_LEARN_MORE_DESCRIPTION_UNCONFIRMED);

    case 'teenByAgeCheck':
      return intl.format(t.OBSCURED_CONTENT_LEARN_MORE_DESCRIPTION_TEEN_V3, {
        handleOnTeenAgeGroupHook: () => openLink(helpArticle(AGE_GROUPS_ARTICLE)),
      });
  }
};

export const WhyMediaIsHiddenModal = ({
  access = 'adult',
  onOpenSettings,
  onAgeCheck,
  onMarkAsNotSensitive,
  ...props
}: WhyMediaIsHiddenModalProps) => {
  const isOnlyForAdults = access === 'ageCheck' || access === 'teenByAgeCheck';

  const closeAnd = (action?: () => void) => () => {
    void props.onClose();
    action?.();
  };

  const learnMoreAction: ModalAction = { text: intl.string(t.LEARN_MORE), onClick: learnMore };

  const dismissAction: ModalAction = {
    text: intl.string(t.OBSCURED_CONTENT_LEARN_MORE_DISMISS),
    onClick: props.onClose,
  };

  const markAction: ModalAction = onMarkAsNotSensitive
    ? { text: intl.string(t.OBSCURED_CONTENT_MARK_FALSE_POSITIVE_CTA), onClick: closeAnd(onMarkAsNotSensitive) }
    : dismissAction;

  const actions: Record<MediaAccess, [secondary: ModalAction, primary: ModalAction]> = {
    adult: [
      markAction,
      { text: intl.string(t.OBSCURED_CONTENT_UPDATE_SETTINGS_CTA), onClick: closeAnd(onOpenSettings) },
    ],

    teen: [markAction, learnMoreAction],
    teenByAgeCheck: [dismissAction, learnMoreAction],

    ageCheck: [
      learnMoreAction,
      { text: intl.string(t.TIGGER_PAWTECT_VERIFY_BUTTON_V2), onClick: closeAnd(onAgeCheck) },
    ],
  };

  const [secondaryAction, primaryAction] = actions[access];

  return (
    <Modal
      {...props}
      title={intl.string(
        isOnlyForAdults ? t.OBSCURED_CONTENT_LEARN_MORE_ADULTS_ONLY_HEADER : t.OBSCURED_CONTENT_LEARN_MORE_HEADER,
      )}
      subtitle={describe(access)}
      actions={[{ ...secondaryAction, variant: 'secondary' }, primaryAction]}
    />
  );
};
