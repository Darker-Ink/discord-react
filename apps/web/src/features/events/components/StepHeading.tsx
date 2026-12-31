import { Heading, Stack, Text } from 'discord-mana';

interface StepHeadingProps {
  title: string;
  subtitle: string;
}

export const StepHeading = ({ title, subtitle }: StepHeadingProps) => (
  <Stack gap={4}>
    <Heading variant="heading-xl/semibold" color="text-strong">
      {title}
    </Heading>

    <Text variant="body-sm/normal" color="text-subtle">
      {subtitle}
    </Text>
  </Stack>
);
