import { Modal, TextButton, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { openLink } from '@/features/message-modals/lib/links';
import { helpArticle } from '@/shared/lib/helpArticle';

const HELP_ARTICLE = helpArticle('18210995019671');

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
  const learnMore = () => openLink(HELP_ARTICLE);

  const closeAnd = (action: () => void) => () => {
    void props.onClose();
    action();
  };

  const secondaryAction: ModalAction = onMarkAsNotSensitive
    ? { text: 'Mark as Not Sensitive', onClick: closeAnd(onMarkAsNotSensitive) }
    : { text: 'Dismiss', onClick: props.onClose };

  const primaryAction: ModalAction = isTeen
    ? { text: 'Learn More', onClick: learnMore }
    : { text: 'Go to Settings', onClick: closeAnd(onOpenSettings) };

  return (
    <Modal
      {...props}
      title="Why we hide some media"
      subtitle={
        isTeen ? (
          'We automatically detect and filter media that may be sensitive to help protect people on Discord who are under 18. If we put you in the wrong age group, you can update your age or contact us.'
        ) : (
          <>
            We automatically detect and filter some media that may be sensitive. You can manage this filter in your
            Messaging Permissions &gt; Content Filters settings or learn more about this{' '}
            <TextButton text="here" textVariant="body-md/normal" onClick={learnMore} />.
          </>
        )
      }
      actions={[
        { ...secondaryAction, variant: 'secondary' },
        { ...primaryAction, variant: 'primary' },
      ]}
    />
  );
};
