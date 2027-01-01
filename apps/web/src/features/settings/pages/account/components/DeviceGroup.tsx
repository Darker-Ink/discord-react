import { Heading, Stack } from 'discord-mana';
import { useId, type ReactNode } from 'react';

interface DeviceGroupProps {
  title: string;
  children: ReactNode;
}

export const DeviceGroup = ({ title, children }: DeviceGroupProps) => {
  const id = useId();

  return (
    <Stack role="group" aria-labelledby={id} gap="xl" padding={{ top: 8, bottom: 8 }}>
      <Heading id={id} variant="heading-sm/semibold" color="text-muted">
        {title}
      </Heading>

      <Stack role="list" gap="xl">
        {children}
      </Stack>
    </Stack>
  );
};
