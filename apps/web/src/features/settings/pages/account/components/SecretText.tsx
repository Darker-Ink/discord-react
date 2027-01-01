import { intl, t } from '@discord/i18n';
import { Stack, Text, TextButton } from 'discord-mana';
import { useState } from 'react';

interface SecretTextProps {
  text: string;

  /** What shows until it's revealed. */
  hiddenText: string;

  revealLabel: string;
  hideLabel: string;
}

/** An email address or a phone number, which isn't on the screen until someone wants to see it. */
export const SecretText = ({ text, hiddenText, revealLabel, hideLabel }: SecretTextProps) => {
  const [isShown, setShown] = useState(false);

  return (
    <Stack direction="horizontal" align="center" gap={4} justify="end">
      <Text variant="body-md/medium">{isShown ? text : hiddenText}</Text>

      <TextButton
        text={intl.string(isShown ? t.HIDE : t.REVEAL)}
        aria-label={isShown ? hideLabel : revealLabel}
        onClick={() => setShown(!isShown)}
      />
    </Stack>
  );
};
