import { RadioGroup } from 'discord-mana';
import type { RadioNode } from '@/features/settings/lib/nodes/types';
import { ControlContainer } from './ControlContainer';

interface RadioViewProps {
  node: RadioNode;
}

export const RadioView = ({ node }: RadioViewProps) => (
  <ControlContainer>
    <RadioGroup
      label={node.useTitle()}
      description={node.useDescription()}
      badge={node.useBadge?.()}
      helperText={node.useHelperText?.()}
      options={node.useOptions()}
      value={node.useValue()}
      disabled={node.useIsDisabled?.()}
      onChange={node.setValue}
    />
  </ControlContainer>
);
