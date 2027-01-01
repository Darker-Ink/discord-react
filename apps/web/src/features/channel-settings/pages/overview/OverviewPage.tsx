import { isForum, isThread, isVocal, ChannelType } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Divider, FieldSet, Heading, Stack } from 'discord-mana';
import { useId } from 'react';
import { AnnouncementField } from './components/AnnouncementField';
import { AutoArchiveSelect } from './components/AutoArchiveSelect';
import { ForumDefaultFields, ForumFields, MediaField } from './components/ForumFields';
import { NameField } from './components/NameField';
import { SettingsPicture } from './components/SettingsPicture';
import { SlowmodeFields } from './components/SlowmodeFields';
import { ThreadFields } from './components/ThreadFields';
import { TopicField } from './components/TopicField';
import { VisibilityField } from './components/VisibilityField';
import { VoiceFields } from './components/VoiceFields';
import { useOverview } from './hooks/useOverview';
import { SLOWMODE_TYPES, TOPIC_TYPES } from './lib/channelKinds';

export const OverviewPage = () => {
  const { channel, values, canManage, change } = useOverview();
  const titleId = useId();
  const hasThreads = TOPIC_TYPES.has(channel.type);

  return (
    <FieldSet aria-labelledby={titleId}>
      <Heading id={titleId} variant="body-lg/medium">
        {intl.string(t.OVERVIEW)}
      </Heading>

      <Stack gap={24}>
        <NameField />
        {TOPIC_TYPES.has(channel.type) && <TopicField />}
        {isForum(channel) && <ForumFields />}
        {SLOWMODE_TYPES.has(channel.type) && <SlowmodeFields />}
        {isThread(channel) && <ThreadFields />}
        {isForum(channel) && <ForumDefaultFields />}
        {(hasThreads || isVocal(channel)) && <VisibilityField />}
        <AnnouncementField />

        {hasThreads && (
          <AutoArchiveSelect
            value={values.defaultAutoArchive}
            onChange={(defaultAutoArchive) => change({ defaultAutoArchive })}
            disabled={!canManage}
            helperText={intl.string(
              isForum(channel)
                ? t.FORM_HELP_DEFAULT_AUTO_ARCHIVE_DURATION_FORUM_POST
                : t.FORM_HELP_DEFAULT_AUTO_ARCHIVE_DURATION,
            )}
          />
        )}

        {channel.type === ChannelType.GuildMedia && <MediaField />}
      </Stack>

      {isVocal(channel) && (
        <>
          <Divider gap={24} />
          <VoiceFields />
        </>
      )}

      {channel.type !== ChannelType.GuildVoice && <SettingsPicture />}
    </FieldSet>
  );
};
