import { LONGEST_TIMEOUT } from '@core/constants';
import type { Status } from '@core/types';
import type { UserSettings } from '@core/userSettings';
import type { ActionContext } from '@core/actions/context';
import type { SettingsEditor } from './createSettingsEditor';

export type SettableStatus = Exclude<Status, 'offline' | 'unknown'>;

export interface NewCustomStatus {
  text: string;
  emoji?: { id?: string | null; name: string } | null;

  /** In milliseconds since 1970. Without it, it stays until it's changed. */
  expiresAt?: number | null;
}

/** Calls `end` when the time that `getEnd` reads from the settings is over. */
const createExpiry = (getEnd: (settings: UserSettings | null) => bigint | undefined, end: () => void) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let endsAt = 0;

  const schedule = () => {
    clearTimeout(timer);

    if (endsAt > 0) {
      const left = endsAt - Date.now();

      timer = setTimeout(left > LONGEST_TIMEOUT ? schedule : end, Math.min(Math.max(left, 0), LONGEST_TIMEOUT));
    }
  };

  return (settings: UserSettings | null) => {
    const next = Number(getEnd(settings) ?? 0n);

    if (next !== endsAt) {
      endsAt = next;
      schedule();
    }
  };
};

export const createStatusActions = ({ stores }: ActionContext, { edit }: SettingsEditor) => {
  /** Without a duration, in milliseconds, it stays until it's changed. */
  const setStatus = (status: SettableStatus, duration?: number) => {
    const now = Date.now();

    edit('settings', 'status', (section) => {
      if (section.status?.value !== status || !section.statusCreatedAtMs) {
        section.statusCreatedAtMs = { value: BigInt(now) };
      }

      section.status = { value: status };
      section.statusExpiresAtMs = duration === undefined ? 0n : BigInt(now + duration);
    });
  };

  /** Null, or one with no text and no emoji, removes it. */
  const setCustomStatus = (status: NewCustomStatus | null) => {
    const { text = '', emoji, expiresAt } = status ?? {};
    const trimmed = text.trim();
    const now = Date.now();

    edit('settings', 'status', (section) => {
      if (!trimmed && !emoji) {
        section.customStatus = undefined;

        return;
      }

      section.customStatus = {
        text: trimmed,
        emojiId: BigInt(emoji?.id ?? 0),
        emojiName: emoji?.name ?? '',
        expiresAtMs: BigInt(expiresAt ?? 0),
        createdAtMs: BigInt(now),
      };
    });
  };

  /** Turns off notifications and sounds without changing the status. Without a duration it stays until it's changed. */
  const setFocusMode = (isOn: boolean, duration?: number) => {
    const endsAt = isOn && duration !== undefined ? BigInt(Date.now() + duration) : 0n;

    edit('settings', 'notifications', (section) => {
      section.quietMode = { value: isOn };
      section.focusModeExpiresAtMs = endsAt;
    });
  };

  // Nothing else ends these when their time is over.
  const expiries = [
    createExpiry(
      (settings) => settings?.status?.statusExpiresAtMs,
      () => setStatus('online'),
    ),
    createExpiry(
      (settings) => settings?.status?.customStatus?.expiresAtMs,
      () => setCustomStatus(null),
    ),
    createExpiry(
      (settings) => settings?.notifications?.focusModeExpiresAtMs,
      () => setFocusMode(false),
    ),
  ];

  stores.userSettings.subscribe(({ settings }, { settings: previous }) => {
    if (settings !== previous) {
      expiries.forEach((check) => check(settings));
    }
  });

  return { setStatus, setCustomStatus, setFocusMode };
};
