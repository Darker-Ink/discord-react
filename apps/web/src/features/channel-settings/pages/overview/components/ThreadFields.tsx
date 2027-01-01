import { ChannelType, SPOILER_CHANNEL_FLAG } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Switch } from 'discord-mana';
import { useOverview } from '@/features/channel-settings/pages/overview/hooks/useOverview';
import { setFlag } from '@/features/channel-settings/pages/overview/lib/setFlag';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { AutoArchiveSelect } from './AutoArchiveSelect';

/** What only threads and posts have. */
export const ThreadFields = () => {
  const { channel, values, canManage, change } = useOverview();
  const isPost = useIsPost(channel);

  return (
    <>
      {values.autoArchive !== undefined && (
        <AutoArchiveSelect
          value={values.autoArchive}
          onChange={(autoArchive) => change({ autoArchive })}
          disabled={!canManage}
          helperText={intl.string(
            isPost ? t.FORM_HELP_AUTO_ARCHIVE_DURATION_FORUM_POST : t.FORM_HELP_AUTO_ARCHIVE_DURATION,
          )}
        />
      )}

      {channel.type === ChannelType.PrivateThread && (
        <div>
          <Switch
            label={intl.string(t.THREAD_INVITABLE_TOGGLE_LABEL)}
            description={intl.string(t.FORM_HELP_THREAD_INVITABLE)}
            checked={values.isInvitable}
            onChange={(isInvitable) => change({ isInvitable })}
            disabled={!canManage}
          />
        </div>
      )}

      <Switch
        label={intl.string(t.SPOILER_CHANNEL)}
        description={intl.string(t.SPOILER_CHANNEL_DESCRIPTION)}
        checked={(values.flags & SPOILER_CHANNEL_FLAG) !== 0}
        onChange={(isOn) => change({ flags: setFlag(values.flags, SPOILER_CHANNEL_FLAG, isOn) })}
        disabled={!canManage}
      />
    </>
  );
};
