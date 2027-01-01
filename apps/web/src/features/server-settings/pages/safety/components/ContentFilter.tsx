import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { getContentFilterOptions } from '@/features/server-settings/pages/safety/lib/levels';
import { saveQuietly } from '@/features/server-settings/pages/safety/lib/saveSafety';
import { helpArticle } from '@/shared/lib/helpArticle';
import { LevelSection } from './LevelSection';

/** Whose images Discord looks through. */
export const ContentFilter = () => {
  const guild = useOpenGuild();

  return (
    <LevelSection
      title={intl.string(t.FORM_LABEL_EXPLICIT_CONTENT_FILTER_V3)}
      description={intl.format(t.FORM_HELP_EXPLICIT_CONTENT_FILTER_V3, {
        helpdeskArticle: helpArticle(HelpArticle.SensitiveContent),
      })}
      selectTitle={intl.string(t.FORM_LABEL_EXPLICIT_CONTENT_FILTER_CHANGE)}
      levels={getContentFilterOptions(guild)}
      value={guild.explicit_content_filter}
      onChange={(level) => saveQuietly(guild.id, { explicit_content_filter: level })}
    />
  );
};
