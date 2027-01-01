import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Modal, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { openLink } from '@/features/message-modals/lib/links';
import { helpArticle } from '@/shared/lib/helpArticle';

interface WhyMediaIsHiddenModalProps extends ModalRenderProps {
  /** Teens can't change the filter. */
  isTeen?: boolean;

  onOpenSettings: () => void;

  /** Offers to say that the filter got this one wrong. */
  onMarkAsNotSensitive?: () => void;
}

export const WhyMediaIsHiddenModal = ({
  isTeen = false,
  onOpenSettings,
  onMarkAsNotSensitive,
  ...props
}: WhyMediaIsHiddenModalProps) => {
  const learnMore = () => openLink(helpArticle(HelpArticle.HiddenMedia));

  const closeAnd = (action: () => void) => () => {
    void props.onClose();
    action();
  };

  const secondaryAction: ModalAction = onMarkAsNotSensitive
    ? { text: intl.string(t.OBSCURED_CONTENT_MARK_FALSE_POSITIVE_CTA), onClick: closeAnd(onMarkAsNotSensitive) }
    : { text: intl.string(t.OBSCURED_CONTENT_LEARN_MORE_DISMISS), onClick: props.onClose };

  const primaryAction: ModalAction = isTeen
    ? { text: intl.string(t.LEARN_MORE), onClick: learnMore }
    : { text: intl.string(t.OBSCURED_CONTENT_UPDATE_SETTINGS_CTA), onClick: closeAnd(onOpenSettings) };

  return (
    <Modal
      {...props}
      title={intl.string(t.OBSCURED_CONTENT_LEARN_MORE_HEADER)}
      subtitle={
        isTeen
          ? intl.string(t.OBSCURED_CONTENT_LEARN_MORE_DESCRIPTION_TEEN_V2)
          : intl.format(t.OBSCURED_CONTENT_LEARN_MORE_DESCRIPTION_ADULT_V3, { handleOnHelpCenterHook: learnMore })
      }
      actions={[
        { ...secondaryAction, variant: 'secondary' },
        { ...primaryAction, variant: 'primary' },
      ]}
    />
  );
};
