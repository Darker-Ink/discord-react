import { parseGiftCode } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Stack, Text, TextInput } from 'discord-mana';
import { useId, useState, type FormEvent } from 'react';
import { openGift, openPromotion } from '@/features/gifts/lib/openGift';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import { client } from '@/shared/lib/client';
import styles from './RedeemCode.module.css';

const EXAMPLE = 'WUMP-AAAAA-BBBBB-CCCCC';

/** Why the last code wasn't accepted. */
type Problem = 'invalid' | 'promotion';

/** A field for the code of a gift. The gift itself is accepted in a window. */
export const RedeemCode = () => {
  const inputId = useId();
  const descriptionId = useId();
  const isHidden = useStreamerMode('hidesPersonalInfo');

  const [text, setText] = useState('');
  const [problem, setProblem] = useState<Problem>();
  const [isPending, setPending] = useState(false);

  const change = (value: string) => {
    setText(value);
    setProblem(undefined);
  };

  const lookUp = async () => {
    const code = parseGiftCode(text);

    if (!code) {
      setProblem('invalid');

      return;
    }

    setPending(true);

    try {
      const gift = await client.gifts.lookUp(code);

      if (gift.promotion) {
        setProblem('promotion');
      } else {
        openGift(gift);
        setText('');
      }
    } catch {
      setProblem('invalid');
    } finally {
      setPending(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();

    if (text) {
      void lookUp();
    }
  };

  return (
    <form onSubmit={submit}>
      <Stack gap={8}>
        <Stack gap={4}>
          <Text tag="label" htmlFor={inputId} variant="body-md/medium" color="text-strong">
            {intl.string(t.APPLICATION_ENTITLEMENT_CODE_REDEMPTION_LABEL)}
          </Text>

          <Text id={descriptionId} variant="body-sm/normal" color="text-subtle">
            {intl.string(t.APPLICATION_ENTITLEMENT_CODE_REDEMPTION_DESCRIPTION)}
          </Text>
        </Stack>

        <div className={styles.row}>
          <div className={styles.input}>
            <TextInput
              id={inputId}
              aria-describedby={descriptionId}
              type={isHidden ? 'password' : 'text'}
              value={text}
              placeholder={EXAMPLE}
              fullWidth
              error={problem === 'invalid' ? intl.string(t.APPLICATION_ENTITLEMENT_CODE_REDEMPTION_INVALID) : undefined}
              helperText={
                problem === 'promotion'
                  ? intl.format(t.APPLICATION_ENTITLEMENT_CODE_REDEMPTION_PROMOTION, {
                      promoLink: () => openPromotion(text.trim()),
                    })
                  : undefined
              }
              onChange={change}
            />
          </div>

          <Button
            type="submit"
            text={intl.string(t.APPLICATION_ENTITLEMENT_CODE_REDEMPTION_REDEEM)}
            loading={isPending}
            disabled={text.length === 0}
          />
        </div>
      </Stack>
    </form>
  );
};
