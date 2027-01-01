import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Switch } from 'discord-mana';
import { useAccess } from '@/features/server-settings/pages/access/hooks/useAccess';
import { accessDraft } from '@/features/server-settings/pages/access/lib/accessValues';
import { helpArticle } from '@/shared/lib/helpArticle';

export const AgeRestriction = () => {
  const { values } = useAccess();

  return (
    <Switch
      label={intl.string(t.FORM_LABEL_NSFW_SERVER)}
      description={intl.format(t.FORM_HELP_NSFW_SERVER, {
        helpArticleLink: helpArticle(HelpArticle.AgeRestrictedServers),
      })}
      checked={values.isAgeRestricted}
      disabled={values.joinType === 'discoverable'}
      onChange={(isAgeRestricted) => accessDraft.change({ isAgeRestricted })}
    />
  );
};
