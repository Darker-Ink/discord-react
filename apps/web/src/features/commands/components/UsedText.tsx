import { Text, type TextProps } from 'discord-mana';

export const UsedText = (props: Partial<TextProps>) => (
  <Text tag="span" variant="body-md/normal" color="text-default" {...props} />
);
