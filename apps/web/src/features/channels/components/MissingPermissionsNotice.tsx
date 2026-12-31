import { ChannelType } from 'discord-api-types/v10';
import { InlineNotice } from 'discord-mana';
import { isVocal } from '@/shared/lib/channels';

/** Why someone can't make a channel private: they wouldn't be able to see it themselves. */
export const MissingPermissionsNotice = ({ type }: { type: ChannelType }) => {
  const isCategory = type === ChannelType.GuildCategory;
  const kind = isCategory ? 'category' : 'channel';

  return (
    <InlineNotice
      type="critical"
      role="alert"
      message={
        isCategory || isVocal(type) ? (
          <>
            <strong>View Channels</strong> and <strong>Connect</strong> permissions required to create this private{' '}
            {kind}.
          </>
        ) : (
          <>
            <strong>View Channels</strong> permission required to create this private {kind}.
          </>
        )
      }
    />
  );
};
