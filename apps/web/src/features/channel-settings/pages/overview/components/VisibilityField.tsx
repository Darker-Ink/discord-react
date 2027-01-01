import { isNsfwChannel, isNsfwGuild, SPOILER_CHANNEL_FLAG } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { InlineNotice, RadioGroup, Stack, type RadioGroupOption } from 'discord-mana';
import { useOverview } from '@/features/channel-settings/pages/overview/hooks/useOverview';
import { setFlag } from '@/features/channel-settings/pages/overview/lib/setFlag';
import { useCurrentUser } from '@/shared/hooks/useEntities';

type Visibility = 'none' | 'spoiler' | 'nsfw';

/** Whether people have to agree to something before they see the channel. */
export const VisibilityField = () => {
  const { channel, guild, parent, values, canManage, change } = useOverview();
  const isTeen = useCurrentUser()?.nsfw_allowed === false;
  const isNsfw = isNsfwChannel({ ...channel, name: values.name, nsfw: values.nsfw }, parent, guild);
  const isLinked = 'linked_lobby' in channel && Boolean(channel.linked_lobby);

  const options: RadioGroupOption<Visibility>[] = [
    {
      value: 'none',
      name: intl.string(t.CHANNEL_CONTENT_VISIBILITY_DEFAULT),
      desc: intl.string(t.CHANNEL_CONTENT_VISIBILITY_DEFAULT_DESCRIPTION),
    },
    {
      value: 'spoiler',
      name: intl.string(t.SPOILER_CHANNEL),
      desc: intl.string(t.SPOILER_CHANNEL_DESCRIPTION),
    },
  ];

  if (!isTeen || isNsfw) {
    options.push({
      value: 'nsfw',
      name: intl.string(t.FORM_LABEL_NSFW_CHANNEL),
      desc: intl.string(t.FORM_HELP_NSFW),
    });
  }

  const select = (next: Visibility) => {
    change({ nsfw: next === 'nsfw', flags: setFlag(values.flags, SPOILER_CHANNEL_FLAG, next === 'spoiler') });
  };

  return (
    <Stack gap={4} padding={{ top: 8, bottom: 8 }}>
      <RadioGroup
        label={intl.string(t.CHANNEL_CONTENT_VISIBILITY)}
        options={options}
        value={isNsfw ? 'nsfw' : values.flags & SPOILER_CHANNEL_FLAG ? 'spoiler' : 'none'}
        onChange={select}
        disabled={!canManage || isLinked || isNsfwGuild(guild) || (isTeen && isNsfw)}
      />

      {isLinked && (
        <InlineNotice
          type="warning"
          message={intl.string(t.CHANNEL_LINKED_LOBBY_CHANNEL_CONTENT_VISIBILITY_DISABLED_REASON)}
          role="none"
        />
      )}
    </Stack>
  );
};
