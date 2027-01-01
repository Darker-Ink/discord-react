import { isForum, isThread } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Divider, FieldSet } from 'discord-mana';
import { useOverview } from '@/features/channel-settings/pages/overview/hooks/useOverview';
import { SlowmodeSelect } from './SlowmodeSelect';

/** Forums have one for posts and one for the messages in them. */
export const SlowmodeFields = () => {
  const { channel, values, canModerate: canChange, change } = useOverview();

  const slowmode = (
    <SlowmodeSelect
      label={intl.string(isForum(channel) ? t.FORUM_SETTING_SLOW_MODE_POSTS : t.FORM_LABEL_SLOWMODE)}
      helperText={intl.string(
        isForum(channel)
          ? t.FORM_HELP_SLOWMODE_FORUM
          : isThread(channel)
            ? t.FORM_HELP_SLOWMODE_THREAD
            : t.FORM_HELP_SLOWMODE,
      )}
      value={values.slowmode}
      onChange={(seconds) => change({ slowmode: seconds })}
      disabled={!canChange}
    />
  );

  if (!isForum(channel)) {
    return slowmode;
  }

  return (
    <>
      <Divider />

      <FieldSet label={intl.string(t.FORM_LABEL_SLOWMODE)}>
        {slowmode}

        <SlowmodeSelect
          label={intl.string(t.FORUM_SETTING_SLOW_MODE_MESSAGES)}
          helperText={intl.string(t.FORUM_SETTING_SLOW_MODE_MESSAGE_TEXT)}
          value={values.threadSlowmode}
          onChange={(threadSlowmode) => change({ threadSlowmode })}
          disabled={!canChange}
        />
      </FieldSet>
    </>
  );
};
