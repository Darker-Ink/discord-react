import { ChannelType, type Channel } from '@discord-react/core';
import { ConfirmModal, openModal, type ConfirmModalProps } from 'discord-mana';
import { useState } from 'react';
import { useLocation } from 'wouter';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import { useChannelName } from './useChannelName';
import { useCurrentRoute } from './useCurrentRoute';

interface LeaveGroupModalProps extends Pick<ConfirmModalProps, 'transitionState' | 'onClose'> {
  name: string;
  onLeave: (isSilent: boolean) => Promise<unknown>;
}

const LeaveGroupModal = ({ name, onLeave, ...modalProps }: LeaveGroupModalProps) => {
  const [isSilent, setIsSilent] = useState(false);

  return (
    <ConfirmModal
      {...modalProps}
      title={`Leave '${name}'`}
      subtitle={`Are you sure you want to leave ${name}? You won't be able to rejoin this group unless you are re-invited.`}
      confirmText="Leave Group"
      checkboxProps={{
        checked: isSilent,
        onChange: setIsSilent,
        label: 'Leave without notifying other members',
      }}
      onConfirm={() => onLeave(isSilent)}
    />
  );
};

/** Closes a DM, or asks first for a group because that leaves it. */
export const useClosePrivateChannel = (channel: Channel) => {
  const { channelId } = useCurrentRoute();
  const [, navigate] = useLocation();
  const name = useChannelName(channel);

  const close = async (isSilent = false) => {
    await client.channels.close(channel.id, { isSilent });

    if (channelId === channel.id) {
      navigate(getChannelPath(null));
    }
  };

  return () => {
    if (channel.type === ChannelType.GroupDM) {
      openModal((modalProps) => <LeaveGroupModal {...modalProps} name={name} onLeave={close} />);
    } else {
      void close();
    }
  };
};
