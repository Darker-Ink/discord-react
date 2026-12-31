import type { ReactNode } from 'react';
import { Stack, Text } from 'discord-mana';

interface EditorSectionProps {
  title: string;
  children: ReactNode;
}

export const EditorSection = ({ title, children }: EditorSectionProps) => (
  <Stack as="section" gap={12}>
    <Text variant="body-sm/semibold" color="text-subtle">
      {title}
    </Text>

    {children}
  </Stack>
);
