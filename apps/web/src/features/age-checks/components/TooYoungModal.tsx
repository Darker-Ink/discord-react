import { intl, t } from '@discord/i18n';
import { Modal, type ModalRenderProps } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { getBirthdayArticle } from '@/features/age-checks/lib/articles';

/** How long the user has to show that the date was wrong. */
const DAYS_LEFT = 30;

interface TooYoungModalProps extends ModalRenderProps {
  /** What Discord says about the age, which depends on the country. */
  reason: string;
}

/** After a birthday that's under the minimum age of Discord. The account can't be used anymore. */
export const TooYoungModal = ({ reason, ...props }: TooYoungModalProps) => {
  const leave = () => {
    props.onClose();
    void client.auth.logout();
  };

  return (
    <Modal
      {...props}
      onClose={leave}
      title={intl.string(t.AGE_GATE_UNDERAGE_EXISTING_HEADER)}
      subtitle={intl.format(t.AGE_GATE_UNDERAGE_EXISTING_BODY_V2, { underageMessage: reason, days: DAYS_LEFT })}
      actions={[
        {
          text: intl.string(t.LEARN_MORE),
          variant: 'secondary',
          onClick: () => void window.open(getBirthdayArticle(), '_blank', 'noopener'),
        },
        { text: intl.string(t.AGE_GATE_UNDERAGE_BACK_TO_LOGIN), onClick: leave },
      ]}
    />
  );
};
