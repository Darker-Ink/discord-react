import { GuildFeature, HelpArticle, Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, EnvelopeIcon, GlobeEarthIcon, Heading, LockIcon, Text, Tooltip } from 'discord-mana';
import { useAccess } from '@/features/server-settings/pages/access/hooks/useAccess';
import { accessDraft, type JoinType } from '@/features/server-settings/pages/access/lib/accessValues';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { helpArticle } from '@/shared/lib/helpArticle';
import { moveTabFocus } from '@/shared/lib/moveTabFocus';
import styles from './JoinTypePicker.module.css';

const JOIN_TYPES = [
  { id: 'invite', title: t.JOIN_RULES_INVITE_ONLY_TITLE, body: t.JOIN_RULES_INVITE_ONLY_BODY, icon: LockIcon },
  { id: 'apply', title: t.JOIN_RULES_APPLY_TITLE, body: t.JOIN_RULES_APPLY_BODY, icon: EnvelopeIcon },

  {
    id: 'discoverable',
    title: t.JOIN_RULES_DISCOVERABLE_TITLE,
    body: t.JOIN_RULES_DISCOVERABLE_BODY,
    icon: GlobeEarthIcon,
  },
] as const;

/** Why a way to join can't be picked. Only administrators can put a server into Server Discovery or take it out. */
const useObstacle = () => {
  const { guild, values } = useAccess();
  const isAdmin = useGuildPermissions(guild.id).can(Permissions.Administrator);
  const isListed = values.joinType === 'discoverable';

  return (joinType: JoinType) => {
    if (joinType !== 'discoverable') {
      return isListed && !isAdmin ? t.JOIN_RULES_DISCOVERABLE_TURN_OFF_ADMIN_ONLY : null;
    }

    if (!guild.features.includes(GuildFeature.Community)) {
      return t.JOIN_RULES_DISCOVERABLE_INELIGIBLE;
    }

    return isListed || isAdmin ? null : t.JOIN_RULES_DISCOVERABLE_TURN_ON_ADMIN_ONLY;
  };
};

export const JoinTypePicker = () => {
  const { values } = useAccess();
  const getObstacle = useObstacle();

  /** The rest starts again from what's saved. */
  const pick = (joinType: JoinType) => {
    accessDraft.reset();
    accessDraft.change(joinType === 'discoverable' ? { joinType, isAgeRestricted: false } : { joinType });
  };

  return (
    <div>
      <Heading variant="body-md/semibold" color="text-strong">
        {intl.string(t.JOIN_RULES_TABBAR_TITLE)}
      </Heading>

      <Text className={styles.body} variant="body-sm/medium" color="text-subtle">
        {intl.format(t.JOIN_RULES_TABBAR_BODY_WITH_HELP_LINK, {
          helpdeskArticle: helpArticle(HelpArticle.MemberApplications),
        })}
      </Text>

      <div className={styles.options} role="tablist" aria-orientation="horizontal" onKeyDown={moveTabFocus}>
        {JOIN_TYPES.map(({ id, title, body, icon: Icon }) => {
          const isSelected = id === values.joinType;
          const obstacle = getObstacle(id);
          const obstacleText = obstacle && intl.string(obstacle);
          const color = isSelected ? 'interactive-text-active' : 'interactive-text-default';

          return (
            <Tooltip key={id} text={obstacleText} position="bottom" spacing={16} hideOnClick={false} ariaHidden>
              <Clickable
                className={clsx(styles.option, isSelected && styles.selected, obstacle && styles.disabled)}
                role="tab"
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                aria-disabled={obstacle !== null}
                aria-label={[intl.string(title), intl.string(body), obstacleText].filter(Boolean).join(', ')}
                onClick={obstacle || isSelected ? undefined : () => pick(id)}
              >
                <Icon size="md" color={`var(--${color})`} />

                <Text tag="strong" variant="body-md/semibold" color={color}>
                  {intl.string(title)}
                </Text>

                <Text tag="span" variant="body-xs/medium" color={color}>
                  {intl.string(body)}
                </Text>
              </Clickable>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
};
