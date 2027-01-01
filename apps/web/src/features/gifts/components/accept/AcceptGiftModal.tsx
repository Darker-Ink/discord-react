import { getDisplayName, type GiftCode } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  Button,
  Heading,
  LegacyModalCloseButton,
  ModalContent,
  ModalRoot,
  Text,
  type ModalRenderProps,
} from 'discord-mana';
import { useId } from 'react';
import { GiftBox } from '@/features/gifts/components/box/GiftBox';
import { useAcceptGift } from '@/features/gifts/hooks/useAcceptGift';
import { getAcceptButton, getAcceptHeader, getAcceptText, isWrapped } from '@/features/gifts/lib/acceptText';
import { getGiftErrorText } from '@/features/gifts/lib/giftErrors';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { GiftIcon } from './GiftIcon';
import styles from './AcceptGiftModal.module.css';

interface AcceptGiftModalProps extends ModalRenderProps {
  /** As it was when the window opened. */
  gift: GiftCode;

  /** Where the link was. */
  channelId?: string;

  /** What the giver wrote. */
  message?: string;
}

const Message = ({ gift, children }: { gift: GiftCode; children: string }) => (
  <>
    <Heading variant="heading-sm/semibold">
      {intl.format(t.GIFT_SENDER_INFO, { sender: getDisplayName(gift.user ?? undefined) })}
    </Heading>

    <Text variant="body-md/semibold" className={styles.message}>
      {children}
    </Text>
  </>
);

/** Takes a gift, and says how that went. */
export const AcceptGiftModal = ({ gift, channelId, message, transitionState, onClose }: AcceptGiftModalProps) => {
  const headerId = useId();
  const user = useClientStore('currentUser', (state) => state.user);
  const { step, error, isPending, next } = useAcceptGift(gift, channelId, () => void onClose());

  const isGiftWrapped = isWrapped(gift);
  const isBoxShown = isGiftWrapped && (step === 'open' || step === 'confirm');

  return (
    <ModalRoot transitionState={transitionState} size="small" className={styles.modal} aria-labelledby={headerId}>
      {!isGiftWrapped && <div className={styles.backdrop} />}
      <LegacyModalCloseButton className={styles.close} onClick={() => void onClose()} />

      <ModalContent className={isGiftWrapped ? styles.wrapped : styles.content}>
        {(!isGiftWrapped || step === 'success') && <GiftIcon gift={gift} />}

        <Heading
          id={headerId}
          variant="heading-xs/semibold"
          className={clsx(styles.header, isBoxShown && styles.wrappedHeader)}
        >
          <div className={clsx(isGiftWrapped && styles.headerText)}>{getAcceptHeader(step, gift, user)}</div>

          {step === 'open' && (
            <div>
              {intl.formatToPlainString(t.GIFT_SENDER_INFO, { sender: getDisplayName(gift.user ?? undefined) })}
            </div>
          )}
        </Heading>

        {isBoxShown ? (
          <GiftBox style={gift.gift_style!} state="action" next="loop" className={styles.box} />
        ) : (
          <Text variant="body-sm/normal" className={styles.text}>
            {step === 'error' ? getGiftErrorText(error) : getAcceptText(step, gift)}
          </Text>
        )}

        {isBoxShown && step === 'confirm' && message && gift.user?.id !== user?.id && (
          <Message gift={gift}>{message}</Message>
        )}

        <Button text={intl.string(getAcceptButton(step, gift))} loading={isPending} onClick={next} />
      </ModalContent>
    </ModalRoot>
  );
};
