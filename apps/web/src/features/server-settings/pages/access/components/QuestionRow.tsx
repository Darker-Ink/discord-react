import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, DragIcon, PencilIcon, Text, TrashIcon } from 'discord-mana';
import { guildModals } from '@/features/guilds';
import type { VerificationField } from '@/features/guilds/lib/verificationForm';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { countWaiting } from '@/features/server-settings/pages/access/lib/countWaiting';
import { openQuestion } from '@/features/server-settings/pages/access/lib/editQuestion';
import { QUESTION_TYPES } from '@/features/server-settings/pages/access/lib/questionTypes';
import styles from './QuestionRow.module.css';

interface QuestionRowProps {
  question: VerificationField;

  /** It stays where it is then, and can't be removed. */
  isOnly: boolean;

  onChange: (question: VerificationField) => void;
  onRemove: () => void;
  isDragged: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;

  /** Another question was dragged over this one. */
  onDragOver: () => void;
}

export const QuestionRow = ({
  question,
  isOnly,
  onChange,
  onRemove,
  isDragged,
  onDragStart,
  onDragEnd,
  onDragOver,
}: QuestionRowProps) => {
  const guild = useOpenGuild();
  const { icon: Icon, label: typeLabel } = QUESTION_TYPES[question.field_type];

  const edit = async () => {
    const count = await countWaiting(guild);
    const open = () => openQuestion(question, onChange);

    if (count > 0) {
      guildModals.editApplication.open({ count, onConfirm: open });
    } else {
      open();
    }
  };

  return (
    <div
      className={styles.row}
      onDragOver={(event) => {
        event.preventDefault();
        onDragOver();
      }}
    >
      <div
        className={clsx(!isOnly && styles.movable, isDragged && styles.dragged)}
        draggable={!isOnly}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        {!isOnly && (
          <span className={styles.handle}>
            <DragIcon size="xs" color="currentColor" />
          </span>
        )}

        <div className={styles.box}>
          <Text className={styles.label} variant="body-md/medium">
            {question.field_type === 'TERMS' ? intl.string(t.MEMBER_VERIFICATION_RULES_QUESTION) : question.label}
          </Text>

          <div className={styles.type}>
            <Icon size="xs" color="currentColor" />

            <Text tag="span" variant="body-sm/medium">
              {intl.string(typeLabel)}
            </Text>
          </div>
        </div>
      </div>

      <div className={styles.actions}>
        <Clickable className={styles.action} aria-label={intl.string(t.EDIT)} onClick={() => void edit()}>
          <PencilIcon size="xs" />
        </Clickable>

        {!isOnly && (
          <Clickable className={styles.action} aria-label={intl.string(t.REMOVE)} onClick={onRemove}>
            <TrashIcon size="xs" />
          </Clickable>
        )}
      </div>
    </div>
  );
};
