import { useState } from 'react';
import {
  EmojiIntention,
  ModalTransitionState,
  TextInput,
  type APIProfileUser,
  type APIUserProfile,
  type ModalRenderProps,
  type StatusType,
} from 'discord-mana';
import { FormModal } from '@/features/modals';
import { findOption, getExpiry } from '@/features/users/lib/clearAfter';
import { MAX_STATUS_LENGTH, type CustomStatus } from '@/features/users/lib/customStatus';
import { EmojiButton } from '@/shared/components/EmojiButton';
import { ClearAfterMenu } from './ClearAfterMenu';
import { StatusPreview } from './StatusPreview';

const PLACEHOLDER = "What's on your mind?";

interface CustomStatusModalProps extends ModalRenderProps {
  user: APIProfileUser;
  profile?: APIUserProfile;
  onlineStatus?: StatusType;

  /** The status that's set now. */
  current?: CustomStatus;

  /** Saves it in `custom_status` of the user's settings. Null removes it. */
  onSave: (status: CustomStatus | null) => unknown;
}

export const CustomStatusModal = ({
  user,
  profile,
  onlineStatus = 'online',
  current,
  onSave,
  ...props
}: CustomStatusModalProps) => {
  const [text, setText] = useState(current?.text ?? '');
  const [emoji, setEmoji] = useState(current?.emoji ?? null);
  const [clearAfter, setClearAfter] = useState(() => findOption(current?.expiresAt));

  const clear = () => {
    setText('');
    setEmoji(null);
  };

  const save = () => {
    const trimmed = text.trim();

    return onSave(trimmed || emoji ? { text: trimmed, emoji, expiresAt: getExpiry(clearAfter) } : null);
  };

  return (
    <FormModal
      {...props}
      title="Set your status"
      cancelText={null}
      submitText="Save"
      actionBarInput={<ClearAfterMenu value={clearAfter} onChange={setClearAfter} />}
      onSubmit={save}
    >
      <StatusPreview
        user={user}
        profile={profile}
        onlineStatus={onlineStatus}
        text={text}
        emoji={emoji}
        placeholder={PLACEHOLDER}
        hasEntered={props.transitionState === ModalTransitionState.ENTERED}
      />

      <TextInput
        autoFocus
        fullWidth
        label="Status"
        placeholder={PLACEHOLDER}
        maxLength={MAX_STATUS_LENGTH}
        value={text}
        onChange={setText}
        leading={{
          button: (
            <EmojiButton
              emoji={emoji ?? undefined}
              pickerIntention={EmojiIntention.STATUS}
              position="left"
              align="top"
              aria-label={emoji ? `Status emoji: ${emoji.name}` : 'Status emoji: not set'}
              onSelect={({ id, name, animated }) => setEmoji({ id, name, animated })}
            />
          ),
        }}
        clearable={{ show: text !== '' || emoji !== null }}
        onClear={clear}
      />
    </FormModal>
  );
};
