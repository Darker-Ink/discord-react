import { intl, t } from '@discord/i18n';
import {
  Modal,
  ModalTransitionState,
  type APIProfileUser,
  type APIUserProfile,
  type ModalRenderProps,
  type StatusType,
} from 'discord-mana';
import { useState } from 'react';
import { findOption, getExpiry } from '@/features/users/lib/clearAfter';
import type { CustomStatus } from '@/features/users/lib/customStatus';
import { ClearAfterSelect } from './ClearAfterSelect';
import { StatusField } from './StatusField';
import { StatusPreview } from './StatusPreview';

export interface CustomStatusModalProps extends ModalRenderProps {
  user: APIProfileUser;
  profile?: APIUserProfile | null;
  onlineStatus?: StatusType;

  /** The status that's set now. */
  current?: CustomStatus;

  /** An idea for what to write, in place of the usual question. */
  prompt?: string;

  /** Saves it in `custom_status` of the user's settings. Null removes it. */
  onSave: (status: CustomStatus | null) => void;
}

export const CustomStatusModal = ({
  user,
  profile,
  onlineStatus = 'online',
  current,
  prompt = intl.string(t.CUSTOM_STATUS_WHATS_ON_YOUR_MIND),
  onSave,
  ...props
}: CustomStatusModalProps) => {
  const [text, setText] = useState(current?.text ?? '');
  const [emoji, setEmoji] = useState(current?.emoji ?? null);
  const [clearAfter, setClearAfter] = useState(() => findOption(current?.expiresAt));

  const save = () => {
    const trimmed = text.trim();

    onSave(trimmed || emoji ? { text: trimmed, emoji, expiresAt: getExpiry(clearAfter) } : null);
    props.onClose();
  };

  return (
    <Modal
      {...props}
      title={intl.string(t.CUSTOM_STATUS_SET_YOUR_STATUS)}
      actionBarInput={<ClearAfterSelect value={clearAfter} onChange={setClearAfter} />}
      actions={[{ text: intl.string(t.SAVE), variant: 'primary', onClick: save }]}
    >
      <StatusPreview
        user={user}
        profile={profile}
        onlineStatus={onlineStatus}
        text={text}
        emoji={emoji}
        placeholder={prompt}
        hasEntered={props.transitionState === ModalTransitionState.ENTERED}
      />

      <StatusField
        text={text}
        emoji={emoji}
        placeholder={prompt}
        onChangeText={setText}
        onChangeEmoji={setEmoji}
        onSubmit={save}
      />
    </Modal>
  );
};
