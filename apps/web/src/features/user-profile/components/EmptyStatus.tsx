import { intl, t } from '@discord/i18n';
import { AddCustomStatusBubble } from 'discord-mana';
import { useState } from 'react';
import { openCustomStatus } from '@/features/users';
import { getRandomPrompt } from '@/features/users/lib/statusPrompts';

/** An idea for a custom status, while the user has none. */
export const EmptyStatus = ({ onClose }: { onClose?: () => void }) => {
  const [promptMessage] = useState(getRandomPrompt);
  const prompt = intl.string(promptMessage);

  return (
    <AddCustomStatusBubble
      prompt={prompt}
      label={intl.string(t.CUSTOM_STATUS_ADD_CUSTOM_STATUS_A11Y_LABEL)}
      description={`${intl.string(t.EXAMPLE)}: ${prompt}`}
      onClick={() => {
        onClose?.();
        openCustomStatus(prompt);
      }}
    />
  );
};
