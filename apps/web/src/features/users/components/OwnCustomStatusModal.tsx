import type { APIProfileUser, ModalRenderProps } from 'discord-mana';
import { useProfileData } from '@/features/user-profile';
import { CustomStatusModal, type CustomStatusModalProps } from './CustomStatusModal';

type OwnCustomStatusModalProps = ModalRenderProps &
  Pick<CustomStatusModalProps, 'onlineStatus' | 'current' | 'prompt' | 'onSave'> & { user: APIProfileUser };

/** With the user's main profile in it, like Discord, even while a server is open. */
export const OwnCustomStatusModal = (props: OwnCustomStatusModalProps) => {
  const { profile } = useProfileData(props.user, null);

  return <CustomStatusModal {...props} profile={profile} />;
};
