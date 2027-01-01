import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { SOURCE_URL } from '@/shared/lib/project';

interface UnofficialLineProps {
  className?: string;
}

/** The short version of `UnofficialNotice`, which stays on the screen. */
export const UnofficialLine = ({ className }: UnofficialLineProps) => (
  <Text className={className} variant="body-sm/normal" color="text-default" tag="p">
    {intl.format(t.UNOFFICIAL_LINE, { url: SOURCE_URL })}
  </Text>
);
