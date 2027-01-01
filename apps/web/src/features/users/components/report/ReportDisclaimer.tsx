import { intl, t } from '@discord/i18n';
import { Text, type TextProps } from 'discord-mana';

/** What you agree to by sending the report. */
export const ReportDisclaimer = ({ color }: Pick<TextProps, 'color'>) => (
  <Text variant="body-sm/normal" color={color}>
    {intl.format(t.MOBILE_REPORTS_SUBMIT_INFO_TEXT, {})}
  </Text>
);
