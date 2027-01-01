import { Text } from 'discord-mana';

/** What went wrong with saving, under a form. */
export const SaveErrorText = ({ children }: { children: string }) => (
  <Text variant="body-sm/normal" color="text-feedback-critical" role="alert">
    {children}
  </Text>
);
