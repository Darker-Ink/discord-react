import { ChannelFlags, ChannelType, ForumLayout, ForumSortOrder, ForumTagMatch } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Checkbox, Divider, Field, Select, Switch } from 'discord-mana';
import { useOverview } from '@/features/channel-settings/pages/overview/hooks/useOverview';
import { setFlag } from '@/features/channel-settings/pages/overview/lib/setFlag';
import { LayoutPicture } from './LayoutPicture';
import { ReactionField } from './ReactionField';
import styles from './SplitSetting.module.css';
import { TagList } from './TagList';

/** The tags of a forum, and the emoji under its posts. */
export const ForumFields = () => {
  const { channel, values, errors, canManage, change } = useOverview();
  const hasUsableTag = channel.available_tags?.some(({ moderated }) => !moderated) ?? false;

  return (
    <>
      <Divider />

      <Field
        label={intl.string(t.FORUM_TAGS)}
        description={intl.string(t.FORM_HELP_FORUM_TAGS)}
        errorMessage={errors.available_tags}
      >
        <TagList />
      </Field>

      <Checkbox
        label={intl.string(t.FORUM_REQUIRE_TAG_NOTE)}
        checked={(values.flags & ChannelFlags.RequireTag) !== 0}
        onChange={(isOn) => change({ flags: setFlag(values.flags, ChannelFlags.RequireTag, isOn) })}
        disabled={!canManage || !hasUsableTag}
      />

      <Divider />
      <ReactionField />
    </>
  );
};

const LayoutField = () => {
  const { values, change } = useOverview();

  return (
    <>
      <Divider />

      <div className={styles.setting}>
        <div className={styles.select}>
          <Select
            selectionMode="single"
            label={intl.string(t.FORUM_CHANNEL_SETTINGS_DEFAULT_LAYOUT)}
            description={intl.string(t.FORUM_CHANNEL_SETTINGS_DEFAULT_LAYOUT_DESCRIPTION)}
            options={[
              { id: 'list', label: intl.string(t.FORUM_CHANNEL_SETTINGS_LIST_VIEW), value: ForumLayout.ListView },
              { id: 'grid', label: intl.string(t.FORUM_CHANNEL_SETTINGS_GRID_VIEW), value: ForumLayout.GalleryView },
            ]}
            value={values.layout}
            onSelectionChange={(layout) => layout && change({ layout })}
          />
        </div>

        <LayoutPicture layout={values.layout} className={styles.picture} />
      </div>

      <Divider />
    </>
  );
};

/** What people see first when they open the forum. They can change it for themselves. */
export const ForumDefaultFields = () => {
  const { channel, values, change } = useOverview();

  return (
    <>
      {channel.type === ChannelType.GuildForum && <LayoutField />}

      <Select
        selectionMode="single"
        label={intl.string(t.FORUM_DEFAULT_SORT_ORDER)}
        description={intl.string(t.FORUM_DEFAULT_SORT_ORDER_DESCRIPTION)}
        options={[
          { id: 'activity', label: intl.string(t.FORUM_SORT_ACTIVITY), value: ForumSortOrder.LatestActivity },
          { id: 'creation', label: intl.string(t.FORUM_SORT_CREATION), value: ForumSortOrder.CreationDate },
        ]}
        value={values.sortOrder}
        onSelectionChange={(sortOrder) => sortOrder !== null && change({ sortOrder })}
      />

      <Select
        selectionMode="single"
        label={intl.string(t.FORUM_CHANNEL_TAG_FILTERING)}
        description={intl.string(t.FORUM_DEFAULT_TAG_MATCH_DESCRIPTION)}
        options={[
          { id: 'some', label: intl.string(t.FORUM_CHANNEL_TAG_MATCH_SOME), value: ForumTagMatch.Some },
          { id: 'all', label: intl.string(t.FORUM_CHANNEL_TAG_MATCH_ALL), value: ForumTagMatch.All },
        ]}
        value={values.tagMatch}
        onSelectionChange={(tagMatch) => tagMatch && change({ tagMatch })}
      />
    </>
  );
};

/** Whether people can save what others post. */
export const MediaField = () => {
  const { values, canManage, change } = useOverview();

  return (
    <Switch
      label={intl.string(t.MEDIA_CHANNEL_HIDE_MEDIA_DOWNLOAD_OPTIONS_TOGGLE_LABEL)}
      description={intl.string(t.MEDIA_CHANNEL_HIDE_MEDIA_DOWNLOAD_OPTIONS_TOGGLE_DESCRIPTION)}
      checked={(values.flags & ChannelFlags.HideMediaDownloadOptions) === 0}
      onChange={(isOn) => change({ flags: setFlag(values.flags, ChannelFlags.HideMediaDownloadOptions, !isOn) })}
      disabled={!canManage}
    />
  );
};
