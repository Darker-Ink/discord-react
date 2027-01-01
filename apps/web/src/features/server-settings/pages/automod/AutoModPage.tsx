import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Heading, InlineNotice, Spinner, Text } from 'discord-mana';
import { useEffect, type ReactNode } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { ContentFilter } from '@/features/server-settings/pages/safety/components/ContentFilter';
import { helpArticle } from '@/shared/lib/helpArticle';
import { RuleList } from './components/RuleList';
import { closeRule, useRuleEditor } from './lib/ruleEditor';
import { loadRules, useRules } from './lib/rules';
import { getRuleCategories } from './lib/ruleTypes';
import styles from './AutoModPage.module.css';

const Rules = () => {
  const guild = useOpenGuild();
  const { rules, isLoading, isBroken } = useRules(guild.id);

  if (isBroken) {
    return (
      <InlineNotice
        type="critical"
        role="alert"
        message={intl.string(t.ERROR_OCCURRED_TRY_AGAIN)}
        action={{
          text: intl.string(t.TRY_AGAIN),
          loading: isLoading,
          onClick: () => void loadRules(guild.id),
        }}
      />
    );
  }

  if (isLoading) {
    return <Spinner className={styles.loading} type="spinningCircle" />;
  }

  return getRuleCategories(guild).map(({ title, types }): ReactNode => (
    <div key={intl.string(title)} className={styles.category}>
      <Text className={styles.categoryTitle} variant="body-lg/normal" color="text-strong">
        {intl.string(title)}
      </Text>

      {types.map((type) => (
        <RuleList key={type} type={type} rules={rules.filter((rule) => rule.trigger_type === type)} />
      ))}
    </div>
  ));
};

/** What Discord checks messages and names for by itself. */
export const AutoModPage = () => {
  const guild = useOpenGuild();
  const { rule: openedRule } = useRuleEditor();

  useEffect(() => void loadRules(guild.id), [guild.id]);

  // What wasn't saved is gone with the page.
  useEffect(() => closeRule, []);

  return (
    <div className={clsx(openedRule && styles.editing)}>
      <Heading variant="heading-lg/semibold" color="text-strong">
        {intl.string(t.GUILD_SETTINGS_AUTOMOD_TITLE)}
      </Heading>

      <div className={styles.about}>
        <Text variant="body-sm/normal" color="text-default">
          {intl.string(t.GUILD_SETTINGS_AUTOMOD_MESSAGE_FILTER_DESCRIPTION)}
        </Text>

        <Text variant="body-sm/medium">
          {intl.format(t.GUILD_AUTOMOD_LEARN_MORE_LINK, { helpUrl: helpArticle(HelpArticle.AutoMod) })}
        </Text>
      </div>

      <Rules />

      <div className={styles.filter}>
        <ContentFilter />
      </div>
    </div>
  );
};
