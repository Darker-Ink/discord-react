import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import { findChannel, findRoleName, type AuditData } from '@/features/server-settings/pages/audit-log/lib/auditData';
import type { AuditChange, AuditEntry, AuditMessage } from '@/features/server-settings/pages/audit-log/lib/types';
import { ChangeMark } from './ChangeMark';
import styles from './OnboardingAnswers.module.css';

interface Answer {
  id: string;
  title: string;
  description?: string | null;
  role_ids?: string[];
  channel_ids?: string[];
}

interface OnboardingAnswersProps {
  entry: AuditEntry;
  change: AuditChange;
  data: AuditData;
}

const keyById = (answers: unknown) =>
  new Map(((answers as Answer[] | null) ?? []).map((answer) => [answer.id, answer]));

const without = (names: string[], others: string[]) => names.filter((name) => !others.includes(name));

/** What was changed of the answers to a question for new members. */
export const OnboardingAnswers = ({ entry, change, data }: OnboardingAnswersProps) => {
  const before = keyById(change.oldValue);
  const after = keyById(change.newValue);

  const getRoles = ({ role_ids: ids = [] }: Answer) => {
    return ids.flatMap((id) => findRoleName(data, id) ?? []).map((name) => `@${name}`);
  };

  const getChannels = ({ channel_ids: ids = [] }: Answer) => {
    return ids.flatMap((id) => findChannel(id)?.name ?? []).map((name) => `#${name}`);
  };

  /** Only the sentences that have something to list. */
  const say = (sentences: [message: AuditMessage, name: 'roles' | 'channels', names: string[]][]) =>
    sentences.flatMap(([message, name, names]): ReactNode[] => {
      return names.length > 0 ? [intl.format(message, { [name]: names.join(', ') })] : [];
    });

  const describeEdit = (old: Answer, answer: Answer) => {
    const edits = (['title', 'description'] as const).filter((key) => (old[key] ?? '') !== (answer[key] ?? ''));

    return [
      ...say([
        [t.GUILD_SETTINGS_AUDIT_LOG_ONBOARDING_PROMPT_ADD_ROLES, 'roles', without(getRoles(answer), getRoles(old))],
        [t.GUILD_SETTINGS_AUDIT_LOG_ONBOARDING_PROMPT_REMOVE_ROLES, 'roles', without(getRoles(old), getRoles(answer))],

        [
          t.GUILD_SETTINGS_AUDIT_LOG_ONBOARDING_PROMPT_ADD_CHANNELS,
          'channels',
          without(getChannels(answer), getChannels(old)),
        ],

        [
          t.GUILD_SETTINGS_AUDIT_LOG_ONBOARDING_PROMPT_REMOVE_CHANNELS,
          'channels',
          without(getChannels(old), getChannels(answer)),
        ],
      ]),

      ...edits.map((key) =>
        intl.format(t.GUILD_SETTINGS_AUDIT_LOG_ONBOARDING_PROMPT_VALUE_CHANGE, {
          key,
          oldValue: old[key] ?? '',
          newValue: answer[key] ?? '',
        }),
      ),
    ];
  };

  return (
    <ul className={styles.answers}>
      {[...after.values()]
        .filter(({ id }) => !before.has(id))
        .map((answer) => (
          <ChangeMark
            key={answer.id}
            entry={entry}
            kind="create"
            details={say([
              [t.GUILD_SETTINGS_AUDIT_LOG_ONBOARDING_PROMPT_WITH_ROLES, 'roles', getRoles(answer)],
              [t.GUILD_SETTINGS_AUDIT_LOG_ONBOARDING_PROMPT_WITH_CHANNELS, 'channels', getChannels(answer)],
            ])}
          >
            {intl.format(t.GUILD_SETTINGS_AUDIT_LOG_ONBOARDING_PROMPT_CREATED_OPTION, { title: answer.title })}
          </ChangeMark>
        ))}

      {[...before.values()]
        .filter(({ id }) => !after.has(id))
        .map((answer) => (
          <ChangeMark key={answer.id} entry={entry} kind="delete">
            {intl.format(t.GUILD_SETTINGS_AUDIT_LOG_ONBOARDING_PROMPT_DELETED_OPTION, { title: answer.title })}
          </ChangeMark>
        ))}

      {[...after.values()].map((answer) => {
        const old = before.get(answer.id);
        const details = old ? describeEdit(old, answer) : [];

        return (
          details.length > 0 && (
            <ChangeMark key={answer.id} entry={entry} kind="update" details={details}>
              {intl.format(t.GUILD_SETTINGS_AUDIT_LOG_ONBOARDING_PROMPT_UPDATED_OPTION, { title: answer.title })}
            </ChangeMark>
          )
        );
      })}
    </ul>
  );
};
