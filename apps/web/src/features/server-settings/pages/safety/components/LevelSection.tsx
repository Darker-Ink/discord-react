import { Stack, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { LevelSelect, type Level } from './LevelSelect';

interface LevelSectionProps<Value extends number> {
  title: string;
  description: ReactNode;

  /** For the list of the levels. */
  selectTitle: string;

  levels: Level<Value>[];
  value: Value;
  onChange: (value: Value) => void;
}

export const LevelSection = <Value extends number>({
  title,
  description,
  selectTitle,
  ...select
}: LevelSectionProps<Value>) => (
  <Stack gap={12}>
    <Stack gap={4}>
      <Text color="text-strong" variant="body-md/semibold">
        {title}
      </Text>

      <Text color="text-default" variant="body-sm/normal">
        {description}
      </Text>
    </Stack>

    <LevelSelect title={selectTitle} {...select} />
  </Stack>
);
