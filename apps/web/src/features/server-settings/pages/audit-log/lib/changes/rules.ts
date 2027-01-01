import type { AuditChange, AuditMessage } from '@/features/server-settings/pages/audit-log/lib/types';

/** Picks what a change says. Without a message it doesn't show. */
export type ChangeRule = (change: AuditChange) => AuditMessage | undefined;

/** By the key of the change. */
export type ChangeMessages = Partial<Record<string, ChangeRule>>;

type Message = AuditMessage | undefined;

const isSet = (value: unknown) => value !== null && value !== undefined;

export const always = (message: AuditMessage): ChangeRule => {
  return () => message;
};

/** `created` is for what had no value before. */
export const bySaved = (created: Message, changed: Message): ChangeRule => {
  return ({ oldValue }) => (isSet(oldValue) ? changed : created);
};

export const orCleared = (cleared: Message, changed: Message): ChangeRule => {
  return ({ newValue }) => (isSet(newValue) ? changed : cleared);
};

export const byBoth = (changed: Message, added: Message, removed: Message): ChangeRule => {
  return ({ oldValue, newValue }) => {
    if (isSet(newValue)) {
      return isSet(oldValue) ? changed : added;
    }

    return isSet(oldValue) ? removed : undefined;
  };
};

export const onOff = (on: AuditMessage, off: AuditMessage): ChangeRule => {
  return ({ newValue }) => (newValue ? on : off);
};

export const byValue = (messages: Partial<Record<string | number, AuditMessage>>): ChangeRule => {
  return ({ newValue }) => messages[String(newValue)];
};

export const byValueOr = (
  messages: Partial<Record<string | number, AuditMessage>>,
  other: AuditMessage,
): ChangeRule => {
  return ({ newValue }) => messages[String(newValue)] ?? other;
};
