import { intl, t } from '@discord/i18n';
import {
  AddCustomStatusBubble,
  UserBanner,
  UserProfileAvatar,
  UserProfileCustomStatus,
  type UserProfileData,
} from 'discord-mana';
import { useState } from 'react';
import { getRandomPrompt } from '@/features/account-panel/lib/statusPrompts';
import styles from './AccountPopoutHeader.module.css';

interface AccountPopoutHeaderProps {
  data: UserProfileData;
  avatarSrc: string | null;
  onOpenProfile: () => void;
  onEditStatus: (prompt: string) => void;
}

export const AccountPopoutHeader = ({ data, avatarSrc, onOpenProfile, onEditStatus }: AccountPopoutHeaderProps) => {
  const { user, displayProfile, customStatus } = data;
  const [promptMessage] = useState(getRandomPrompt);
  const prompt = intl.string(promptMessage);

  return (
    <div className={styles.header}>
      <UserBanner userId={user.id} displayProfile={displayProfile} avatarSrc={avatarSrc} themeType="POPOUT" />

      <UserProfileAvatar
        user={user}
        displayProfile={displayProfile}
        presence={data.presence}
        avatarDecorationOverride={data.avatarDecoration}
        avatarSize={80}
        onOpenProfile={onOpenProfile}
      />

      {customStatus ? (
        <UserProfileCustomStatus
          user={user}
          displayName={data.displayName}
          emoji={customStatus.emoji}
          state={customStatus.state}
          isCurrentUser
          themeType="POPOUT"
        />
      ) : (
        <AddCustomStatusBubble
          prompt={prompt}
          label={intl.string(t.CUSTOM_STATUS_ADD_CUSTOM_STATUS_A11Y_LABEL)}
          onClick={() => onEditStatus(prompt)}
        />
      )}
    </div>
  );
};
