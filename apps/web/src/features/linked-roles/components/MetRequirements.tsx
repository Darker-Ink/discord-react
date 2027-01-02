import { AvatarSizes, BotTag, CheckmarkLargeIcon, Text } from 'discord-mana';
import { isOfficialApp } from '@/features/linked-roles/lib/officialApps';
import type { RequirementGroup } from '@/features/linked-roles/lib/requirementGroups';
import { describeMetRequirement } from '@/features/linked-roles/lib/requirementTexts';
import { useShownPlatform } from '@/features/settings/pages/connected-apps/hooks/useShownPlatform';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { isVerifiedBot } from '@/shared/lib/isVerifiedBot';
import { OfficialAppMark } from './get-role/OfficialAppMark';
import styles from './MetRequirements.module.css';

interface MetRequirementsProps {
  group: RequirementGroup;
}

/** One account that someone connected, and what had to be true for it. */
export const MetRequirements = ({ group: { first, rules } }: MetRequirementsProps) => {
  const { connection_type: type, application: app } = first;
  const platform = useShownPlatform(type);
  const isOfficial = isOfficialApp(app?.id);

  return (
    <div>
      <div className={styles.account}>
        {!app && <img className={styles.logo} src={platform.icon} alt="" />}
        {app?.bot && <UserAvatar className={styles.logo} user={app.bot} size={AvatarSizes.SIZE_20} />}

        <Text variant="body-sm/medium" color="interactive-text-active">
          {app?.name ?? platform.name}
        </Text>

        {isOfficial && (
          <div className={styles.tag}>
            <OfficialAppMark />
          </div>
        )}

        {app?.bot && !isOfficial && <BotTag className={styles.tag} verified={isVerifiedBot(app.bot)} />}
      </div>

      {rules.map((rule) => {
        const text = describeMetRequirement(rule);

        return (
          text && (
            <div key={rule.connection_metadata_field} className={styles.rule}>
              <CheckmarkLargeIcon className={styles.check} size="custom" width={18} height={18} color="currentColor" />

              <Text variant="body-xs/medium" color="text-strong">
                {text}
              </Text>
            </div>
          )
        );
      })}
    </div>
  );
};
