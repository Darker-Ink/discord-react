import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Heading, Switch } from 'discord-mana';
import { readRules, RulesEditor } from '@/features/guilds/components/RulesEditor';
import { createRulesField } from '@/features/guilds/lib/verificationForm';
import { useAccess } from '@/features/server-settings/pages/access/hooks/useAccess';
import { accessDraft } from '@/features/server-settings/pages/access/lib/accessValues';
import { PreviewButton } from './PreviewButton';
import styles from './RulesSection.module.css';

/** Rules that new members agree to, for servers where nobody has to apply. */
export const RulesSection = () => {
  const {
    values: { hasRules, rules },
  } = useAccess();

  return (
    <>
      <Switch
        label={intl.string(t.JOIN_RULES_INVITE_SERVER_RULES_TITLE)}
        description={intl.string(t.JOIN_RULES_INVITE_SERVER_RULES_BODY)}
        checked={hasRules}
        onChange={(checked) => accessDraft.change({ hasRules: checked, rules })}
      />

      {hasRules && <PreviewButton fields={[createRulesField(readRules(rules))]} />}

      <div className={clsx(styles.rules, !hasRules && styles.off)}>
        <div inert={!hasRules}>
          <Heading className={styles.title} variant="body-xs/semibold" color="text-muted">
            {intl.string(t.JOIN_RULES_INVITE_RULES)}
          </Heading>

          <RulesEditor rules={rules} onChange={(changed) => accessDraft.change({ rules: changed })} />
        </div>
      </div>
    </>
  );
};
