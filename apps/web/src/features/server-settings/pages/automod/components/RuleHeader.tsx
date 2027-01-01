import { intl, t } from '@discord/i18n';
import { AutoModerationRuleTriggerType } from 'discord-api-types/v10';
import { Button, Clickable, Heading, MoreVerticalIcon, Switch, Text, TextInput, Tooltip } from 'discord-mana';
import { useState, type KeyboardEvent, type MouseEventHandler, type ReactNode, type SyntheticEvent } from 'react';
import { changeRule } from '@/features/server-settings/pages/automod/lib/ruleEditor';
import { isDefaultRule, RULE_TYPES, type AutoModRule } from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { saveRule } from '@/features/server-settings/pages/automod/lib/saveRule';
import { ActionPills } from './ActionPills';
import styles from './RuleHeader.module.css';

const MAX_NAME_LENGTH = 100;

/** A click on the rest of the header opens the card. */
const stop = (event: SyntheticEvent) => event.stopPropagation();

const Controls = ({ children }: { children: ReactNode }) => (
  <div className={styles.controls} role="presentation" onClick={stop} onKeyDown={stop}>
    {children}
  </div>
);

interface MenuButtonProps {
  onOpenMenu: MouseEventHandler<HTMLElement>;
}

const MenuButton = ({ onOpenMenu }: MenuButtonProps) => (
  <Tooltip text={intl.string(t.MORE)}>
    <Clickable className={styles.more} aria-label={intl.string(t.MORE_OPTIONS)} onClick={onOpenMenu}>
      <MoreVerticalIcon color="currentColor" />
    </Clickable>
  </Tooltip>
);

const RuleIcon = ({ rule }: { rule: AutoModRule }) => {
  const { icon: Icon } = RULE_TYPES[rule.trigger_type];

  return (
    <div className={styles.icon}>
      <Icon color="currentColor" />
    </div>
  );
};

const getWordCount = ({ trigger_type: type, trigger_metadata: metadata }: AutoModRule) => {
  if (type !== AutoModerationRuleTriggerType.Keyword) {
    return '';
  }

  const keywordCount = metadata.keyword_filter?.length ?? 0;
  const regexPatternCount = metadata.regex_patterns?.length ?? 0;

  return regexPatternCount > 0
    ? intl.formatToPlainString(t.GUILD_AUTOMOD_KEYWORD_FILTER_HEADER_WORD_AND_REGEX_COUNT, {
        keywordCount,
        regexPatternCount,
      })
    : intl.formatToPlainString(t.GUILD_AUTOMOD_KEYWORD_FILTER_HEADER_WORD_COUNT, { keywordCount });
};

/** A rule whose card is closed. */
export const SavedRuleHeader = ({ rule, onOpenMenu }: MenuButtonProps & { rule: AutoModRule }) => {
  const [pending, setPending] = useState<boolean>();

  const change = async (isOn: boolean) => {
    if (pending !== undefined) {
      return;
    }

    setPending(isOn);
    await saveRule({ ...rule, enabled: isOn }).catch(() => {});
    setPending(undefined);
  };

  return (
    <div className={styles.header}>
      <RuleIcon rule={rule} />

      <div className={styles.text}>
        <Heading className={styles.title} variant="body-md/semibold" color="text-strong">
          <div className={styles.name}>{rule.name}</div>

          <Text className={styles.count} tag="span" variant="body-sm/normal">
            {getWordCount(rule)}
          </Text>
        </Heading>

        <ActionPills ruleType={rule.trigger_type} rule={rule} />
      </div>

      <Controls>
        <Switch label={rule.name} hideLabel checked={pending ?? rule.enabled} onChange={(isOn) => void change(isOn)} />
        {!isDefaultRule(rule) && <MenuButton onOpenMenu={onOpenMenu} />}
      </Controls>
    </div>
  );
};

/** What a kind of rule does, before the server has one. */
export const SetUpHeader = ({ rule, onSetUp }: { rule: AutoModRule; onSetUp: () => void }) => {
  const { trigger_type: type } = rule;
  const { name, description } = RULE_TYPES[type];

  return (
    <div className={styles.header}>
      <RuleIcon rule={rule} />

      <div className={styles.text}>
        <Heading className={styles.name} variant="body-md/semibold" color="text-strong">
          {intl.string(name)}
        </Heading>

        <Text className={styles.description} variant="body-sm/normal" color="text-default">
          {intl.string(description)}
        </Text>

        <ActionPills ruleType={type} />
      </div>

      <Controls>
        <Button
          size="sm"
          text={intl.string(
            type === AutoModerationRuleTriggerType.Keyword ? t.CREATE : t.GUILD_AUTOMOD_RULE_SETUP_BUTTON,
          )}
          onClick={onSetUp}
        />
      </Controls>
    </div>
  );
};

/** The one of the card that's open. */
export const OpenRuleHeader = ({ rule, onOpenMenu }: MenuButtonProps & { rule: AutoModRule }) => {
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.stopPropagation();
    }
  };

  return (
    <div className={styles.header}>
      <div className={styles.text} role="presentation" onClick={stop} onKeyDown={handleKeyDown}>
        <TextInput
          label={intl.string(t.GUILD_AUTOMOD_INPUT_FILTER_NAME)}
          placeholder={intl.string(t.GUILD_AUTOMOD_INPUT_FILTER_NAME_PLACEHOLDER)}
          maxLength={MAX_NAME_LENGTH}
          value={rule.name}
          onChange={(name) => changeRule({ name })}
        />
      </div>

      <Controls>
        <Switch
          label={rule.name || intl.string(RULE_TYPES[rule.trigger_type].name)}
          hideLabel
          checked={rule.enabled}
          onChange={(isOn) => changeRule({ enabled: isOn })}
        />

        <MenuButton onOpenMenu={onOpenMenu} />
      </Controls>
    </div>
  );
};
