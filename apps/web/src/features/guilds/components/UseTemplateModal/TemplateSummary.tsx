import type { APITemplate } from 'discord-api-types/v10';
import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import styles from './TemplateSummary.module.css';

interface TemplateSummaryProps {
  template: APITemplate;
  headerId: string;
}

/** What a template is called, who made it, and how often it was used. */
export const TemplateSummary = ({ template, headerId }: TemplateSummaryProps) => (
  <div className={styles.summary}>
    <Heading id={headerId} variant="heading-xl/semibold" className={styles.title}>
      {intl.string(t.GUILD_TEMPLATE_CREATE_DISCORD)}
    </Heading>

    <Text variant="body-md/normal" color="text-default" className={styles.subtitle}>
      {intl.string(t.GUILD_TEMPLATE_BASED_ON)}
    </Text>

    <Heading variant="heading-xl/semibold" className={styles.title}>
      {template.name}
    </Heading>

    {template.description && (
      <Text variant="body-md/normal" color="text-default" className={styles.description}>
        {template.description}
      </Text>
    )}

    <div className={styles.usage}>
      {intl.format(t.GUILD_TEMPLATE_USAGES_BY_CREATOR2, {
        usageCount: template.usage_count,
        creator: template.creator?.username ?? '',
        creatorHook: (name) => name,
      })}
    </div>
  </div>
);
