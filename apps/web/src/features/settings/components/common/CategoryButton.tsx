import { Button, Stack, type ButtonProps } from 'discord-mana';

/** A button at the end of a category's title. */
export const CategoryButton = (props: ButtonProps) => (
  <Stack direction="horizontal" gap="sm" fullWidth={false}>
    <Button variant="secondary" {...props} />
  </Stack>
);
