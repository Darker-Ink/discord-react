import { intl, t } from '@discord/i18n';
import { AvatarSizes, Card, Heading, Text } from 'discord-mana';
import { useAccount } from '@/features/settings/pages/account/hooks/useAccount';
import { getStandingLook, GUIDELINES_URL, TERMS_URL } from '@/features/settings/pages/account/lib/standingStates';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { AccountHealth } from './AccountHealth';
import styles from './StandingSummary.module.css';

interface StandingSummaryProps {
  state: number;
}

export const StandingSummary = ({ state }: StandingSummaryProps) => {
  const user = useAccount((account) => account);
  const look = getStandingLook(state);

  if (!user || !look) {
    return null;
  }

  return (
    <Card className={styles.summary} outline={false} type={Card.Types.CUSTOM}>
      <div className={styles.profile}>
        <div className={styles.avatar}>
          <UserAvatar user={{ ...user, avatar_decoration_data: null }} size={AvatarSizes.SIZE_80} />
        </div>
      </div>

      <div className={styles.status}>
        <div className={styles.title}>
          <Heading variant="heading-lg/medium" color="text-strong">
            {intl.format(look.title, {
              hook: (text) => (
                <Text key="state" tag="span" variant="heading-lg/semibold" style={{ color: look.color.css }}>
                  {text}
                </Text>
              ),
            })}
          </Heading>

          <Text variant="body-sm/normal" color="text-default">
            {look.description
              ? intl.string(look.description)
              : intl.format(t.SAFETY_HUB_ACCOUNT_STANDING_ALL_GOOD_DESCRIPTION_V2, {
                  termsOfService: TERMS_URL,
                  communityGuidelines: GUIDELINES_URL,
                })}
          </Text>
        </div>

        <AccountHealth state={state} />
      </div>
    </Card>
  );
};
