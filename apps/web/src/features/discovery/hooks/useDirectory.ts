import { MINUTE } from '@discord/core';
import { useLocale } from '@discord/i18n';
import { useEffect, useEffectEvent, useState } from 'react';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

const MAX_AGE = 10 * MINUTE;

interface Answer {
  value?: unknown;
  isLoading: boolean;
  hasFailed: boolean;
  loadedAt: number;
}

const answers = createStore<Record<string, Answer>>()(() => ({}));

clearOnLogout(answers);

const load = async (key: string, request: () => Promise<unknown>) => {
  const known = answers.getState()[key];

  if (known && (known.isLoading || Date.now() - known.loadedAt <= MAX_AGE)) {
    return;
  }

  answers.setState({ [key]: { value: known?.value, isLoading: true, hasFailed: false, loadedAt: 0 } });

  const next = await request().then(
    (value) => ({ value, isLoading: false, hasFailed: false, loadedAt: Date.now() }),
    () => ({ isLoading: false, hasFailed: true, loadedAt: 0 }),
  );

  answers.setState({ [key]: next });
};

/** Something about the apps that everybody can find, which is kept for a while. While the next one loads it's still the
 * last one. */
export const useDirectory = <Value>(name: string, request: (locale: string) => Promise<Value>) => {
  const locale = useLocale();
  const key = `${locale}:${name}`;
  const answer = useStore(answers, (state) => state[key]);
  const value = answer?.value as Value | undefined;
  const [last, setLast] = useState(value);
  const requestInLocale = useEffectEvent(() => request(locale));

  if (value !== undefined && value !== last) {
    setLast(value);
  }

  useEffect(() => void load(key, requestInLocale), [key]);

  return {
    value: value ?? last,
    isLoading: !answer || answer.isLoading,
    hasFailed: answer?.hasFailed ?? false,
  };
};
