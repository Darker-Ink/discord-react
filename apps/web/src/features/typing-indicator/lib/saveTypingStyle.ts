import type { TypingStyle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { client } from '@/shared/lib/client';
import { isSameStyle, toSavedStyle } from './typingStyle';

interface UnsavedStyle {
  /** What's on its way to Discord. The settings show it when they're closed and opened again meanwhile. */
  style: TypingStyle | null;
}

export const unsavedStyleStore = createStore<UnsavedStyle>(() => ({ style: null }));

clearOnLogout(unsavedStyleStore);

let isSaving = false;

/** Saves one change after the other, and only the last one when there were more meanwhile. */
export const saveTypingStyle = async (style: TypingStyle) => {
  unsavedStyleStore.setState({ style });

  if (isSaving) {
    return;
  }

  isSaving = true;

  for (let next: TypingStyle | null = style; next;) {
    const current: TypingStyle = next;

    try {
      await client.account.updateAccount({ typing_indicator_style: toSavedStyle(current) });
    } catch {
      showToast({ text: intl.string(t.USER_SETTINGS_EDIT_PROFILE_GENERIC_ERROR), variant: 'critical' });
    }

    const { style: latest } = unsavedStyleStore.getState();

    next = isSameStyle(latest, current) ? null : latest;
  }

  isSaving = false;
  unsavedStyleStore.setState({ style: null });
};
