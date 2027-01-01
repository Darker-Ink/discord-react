import { InlineNotice, Stack, Switch } from 'discord-mana';
import type { ToggleNode } from '@/features/settings/lib/nodes/types';
import { ControlContainer } from './ControlContainer';

interface ToggleViewProps {
  node: ToggleNode;
}

export const ToggleView = ({ node }: ToggleViewProps) => {
  const isDisabled = node.useIsDisabled?.() ?? false;
  const notice = node.useDisabledNotice?.();

  return (
    <ControlContainer>
      <Stack gap={12}>
        <Switch
          label={node.useTitle()}
          description={node.useDescription()}
          badge={node.useBadge?.()}
          hasIcon={node.hasIcon}
          checked={node.useValue()}
          disabled={isDisabled}
          onChange={node.setValue}
        />

        {isDisabled && notice && <InlineNotice type={notice.type} message={notice.message} role="status" />}
      </Stack>
    </ControlContainer>
  );
};
