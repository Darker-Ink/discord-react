import { intl, t } from '@discord/i18n';
import { CheckmarkLargeIcon, HiddenVisually, Text, XSmallIcon } from 'discord-mana';
import styles from './PlanValue.module.css';

/** How much of something a plan has, or a mark for whether it has it. */
export const PlanValue = ({ value }: { value: boolean | string }) => {
  if (typeof value === 'string') {
    return (
      <Text variant="body-md/semibold" color="text-strong">
        {value}
      </Text>
    );
  }

  const Icon = value ? CheckmarkLargeIcon : XSmallIcon;

  return (
    <>
      <Icon size="md" color="currentColor" className={value ? styles.included : styles.missing} aria-hidden />
      <HiddenVisually>{intl.string(value ? t.INCLUDED : t.NOT_INCLUDED)}</HiddenVisually>
    </>
  );
};
