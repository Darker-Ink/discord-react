import { Select } from 'discord-mana';
import type { MultiSelectNode, SelectNode } from '@/features/settings/lib/nodes/types';
import { ControlContainer } from './ControlContainer';

interface SelectViewProps {
  node: SelectNode | MultiSelectNode;
}

export const SelectView = ({ node }: SelectViewProps) => {
  const value = node.useValue();

  const fieldProps = {
    label: node.useTitle(),
    description: node.useDescription(),
    badge: node.useBadge?.(),
    options: node.useOptions(),
    clearable: node.clearable,
    disabled: node.useIsDisabled?.(),
    layout: 'horizontal-responsive',
    fullWidth: true,
    fitContent: true,
  } as const;

  return (
    <ControlContainer>
      {node.kind === 'select' ? (
        <Select {...fieldProps} selectionMode="single" value={value} onSelectionChange={node.setValue} />
      ) : (
        <Select
          {...fieldProps}
          wrapTags={node.wrapTags}
          selectionMode="multiple"
          value={value}
          onSelectionChange={node.setValue}
        />
      )}
    </ControlContainer>
  );
};
