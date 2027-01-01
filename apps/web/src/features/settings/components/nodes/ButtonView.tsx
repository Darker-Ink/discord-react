import { Button, Stack } from 'discord-mana';
import { useState } from 'react';
import type { ButtonNode } from '@/features/settings/lib/nodes/types';
import { IconSquare } from '@/features/settings/components/common/IconSquare';
import { SettingRow } from '@/features/settings/components/common/SettingRow';

interface ButtonViewProps {
  node: ButtonNode;
}

export const ButtonView = ({ node }: ButtonViewProps) => {
  const [isBusy, setBusy] = useState(false);
  const isLoading = node.useIsLoading?.() ?? false;
  const icon = node.useLeadingIcon?.();

  const click = async () => {
    const result = node.onClick();

    if (result instanceof Promise) {
      setBusy(true);

      try {
        await result;
      } finally {
        setBusy(false);
      }
    }
  };

  return (
    <SettingRow
      title={node.useTitle()}
      description={node.useDescription()}
      leading={icon && <IconSquare {...icon} />}
      trailing={
        <Stack direction="horizontal" align="center" justify="end" gap="md">
          {node.useTrailing?.()}

          <Button
            text={node.useLabel()}
            aria-label={node.useAriaLabel?.()}
            variant={node.useVariant?.()}
            disabled={node.useIsDisabled?.()}
            loading={isBusy || isLoading}
            onClick={() => void click()}
          />
        </Stack>
      }
    />
  );
};
