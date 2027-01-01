import { GuildIcon, GuildIconSizes, Text, Tooltip } from '@discord-mana/components';
import { ClydeIcon } from '@discord-mana/icons';
import type { UserProfileData } from './useUserProfileData';
import { useUserProfileI18n } from './userProfileI18n';
import styles from './MemberSince.module.css';

const TOOLTIP_DELAY = 300;

/** When someone joined Discord, and the server too on a server profile. */
export const MemberSince = ({ data }: { data: UserProfileData }) => {
  const i18n = useUserProfileI18n();
  const { guild, member, displayProfile } = data;
  const joinedDiscord = <Text variant="body-sm/normal">{i18n.DATE_FORMAT(data.memberSince)}</Text>;
  if (displayProfile?.guildId == null || guild == null || member == null) {
    return joinedDiscord;
  }
  return (
    <div className={styles.dates}>
      <div className={styles.date}>
        <Tooltip text={i18n.DISCORD} delay={TOOLTIP_DELAY}>
          <ClydeIcon size="custom" width={16} height={16} color="currentColor" className={styles.discord} />
        </Tooltip>
        {joinedDiscord}
      </div>
      <div className={styles.dot} />
      <div className={styles.date}>
        <Tooltip text={guild.name} delay={TOOLTIP_DELAY}>
          <GuildIcon guild={guild} size={GuildIconSizes.SMOL} className={styles.guild} />
        </Tooltip>
        <Text variant="body-sm/normal">{i18n.DATE_FORMAT(new Date(member.joined_at))}</Text>
      </div>
    </div>
  );
};

MemberSince.displayName = 'UserProfileMemberSince';
