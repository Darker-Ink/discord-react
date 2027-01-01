import { ExpandableCard } from '@/features/server-settings/components/ExpandableCard';
import { closeRule, openRuleSafely, useRuleEditor } from '@/features/server-settings/pages/automod/lib/ruleEditor';
import { isNewRule, type AutoModRule } from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { OpenRuleHeader, SavedRuleHeader, SetUpHeader } from './RuleHeader';
import { RuleMenu } from './RuleMenu';
import { RuleSteps } from './RuleSteps';

/** A rule. Its card opens to change it. */
export const RuleCard = ({ rule }: { rule: AutoModRule }) => {
  const { rule: openedRule, hasChanges } = useRuleEditor();
  const isOpen = openedRule?.id === rule.id;
  const shownRule = isOpen ? openedRule : rule;

  const { openContextMenu, contextMenu } = useContextMenu((props) => <RuleMenu {...props} rule={shownRule} />);

  const toggle = () => {
    if (!isOpen) {
      openRuleSafely(rule);
    } else if (!hasChanges) {
      closeRule();
    }
  };

  const renderHeader = () => {
    if (isOpen) {
      return <OpenRuleHeader rule={shownRule} onOpenMenu={openContextMenu} />;
    }

    return isNewRule(rule) ? (
      <SetUpHeader rule={rule} onSetUp={() => openRuleSafely(rule)} />
    ) : (
      <SavedRuleHeader rule={rule} onOpenMenu={openContextMenu} />
    );
  };

  return (
    <>
      <ExpandableCard header={renderHeader()} isExpanded={isOpen} onExpand={toggle} onContextMenu={openContextMenu}>
        {isOpen && <RuleSteps rule={shownRule} />}
      </ExpandableCard>

      {contextMenu}
    </>
  );
};
