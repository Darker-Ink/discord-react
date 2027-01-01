import type { Role } from '@discord/core';
import { intl } from '@discord/i18n';
import { ForumTag, ForumTagSizes, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import type { AuditData } from '@/features/server-settings/pages/audit-log/lib/auditData';
import type { AuditTag } from '@/features/server-settings/pages/audit-log/lib/expandChange';
import { formatValue, toHex } from '@/features/server-settings/pages/audit-log/lib/formatValue';
import { getSubtarget } from '@/features/server-settings/pages/audit-log/lib/getSubtarget';
import type { ShownChange } from '@/features/server-settings/pages/audit-log/lib/getChanges';
import type { AuditEntry } from '@/features/server-settings/pages/audit-log/lib/types';
import { getEmojiURL } from '@/shared/lib/cdn';
import { AppName } from './AppName';
import { OnboardingAnswers } from './OnboardingAnswers';
import { ServerGuideChange } from './ServerGuideChange';
import styles from './AuditChangeLine.module.css';

const KIND_COLORS = {
  create: 'text-feedback-positive',
  update: 'text-feedback-warning',
  delete: 'text-feedback-critical',
} as const;

const ColorDot = ({ color }: { color: unknown }) => (
  <span className={styles.color} style={{ backgroundColor: toHex(color) }} />
);

const RoleColors = ({ colors }: { colors: Role['colors'] }) => {
  const shown = [colors.primary_color, colors.secondary_color, colors.tertiary_color].filter((color) => {
    return color !== null && color !== undefined;
  });

  return shown.map((color, index) => (
    <span key={index}>
      <span className={styles.colorName}>{`${index > 0 ? ', ' : ''}${toHex(color)} `}</span>
      <ColorDot color={color} />
    </span>
  ));
};

const Tag = ({ tag }: { tag: unknown }) => <ForumTag tag={tag as AuditTag} size={ForumTagSizes.SMALL} />;

const Emoji = ({ id }: { id: unknown }) => (
  <img src={getEmojiURL({ id: String(id), animated: false })} alt="" className={styles.emoji} />
);

/** The app that made the lobby a channel is linked to. */
const getAppId = (lobby: unknown) => (lobby as { application_id?: string } | null | undefined)?.application_id;

interface AuditChangeLineProps {
  entry: AuditEntry;
  change: ShownChange;

  /** Counted from 1. */
  number: number;

  data: AuditData;
}

export const AuditChangeLine = ({ entry, change, number, data }: AuditChangeLineProps) => {
  const { key, oldValue, newValue, message, subtarget, list } = change;

  const text = intl.format(message, {
    oldValue: formatValue(entry, key, oldValue, data),
    newValue: formatValue(entry, key, newValue, data),
    count: Array.isArray(newValue) ? newValue.length : 0,
    subtarget: subtarget ?? getSubtarget(entry, data) ?? '',
    newColorHook: (_: ReactNode, hookKey: string) => <ColorDot key={hookKey} color={newValue} />,
    oldColorHook: (_: ReactNode, hookKey: string) => <ColorDot key={hookKey} color={oldValue} />,
    newColorsHook: (_: ReactNode, hookKey: string) => <RoleColors key={hookKey} colors={newValue as Role['colors']} />,
    oldTagHook: (_: ReactNode, hookKey: string) => <Tag key={hookKey} tag={oldValue} />,
    newTagHook: (_: ReactNode, hookKey: string) => <Tag key={hookKey} tag={newValue} />,
    oldEmojiHook: (_: ReactNode, hookKey: string) => <Emoji key={hookKey} id={oldValue} />,
    newEmojiHook: (_: ReactNode, hookKey: string) => <Emoji key={hookKey} id={newValue} />,

    applicationHook: (_: ReactNode, hookKey: string) => (
      <AppName key={hookKey} id={getAppId(oldValue) ?? getAppId(newValue) ?? ''} />
    ),

    oldApplicationHook: (_: ReactNode, hookKey: string) => <AppName key={hookKey} id={String(oldValue)} />,
    newApplicationHook: (_: ReactNode, hookKey: string) => <AppName key={hookKey} id={String(newValue)} />,
  });

  return (
    <div className={styles.line}>
      <Text variant="mono-md/bold" color={KIND_COLORS[entry.kind]}>
        {String(number).padStart(2, '0')}
        <span className={styles.dash}>{'\u2014'}</span>
      </Text>

      <div className={styles.change}>
        <div className={styles.text}>{text}</div>

        {list?.map((item, index) => (
          <div key={index} className={styles.item}>
            {item}
          </div>
        ))}

        {entry.target === 'onboardingPrompt' && key === 'options' && (
          <OnboardingAnswers entry={entry} change={change} data={data} />
        )}

        {entry.target === 'homeSettings' && <ServerGuideChange entry={entry} change={change} data={data} />}
      </div>
    </div>
  );
};
