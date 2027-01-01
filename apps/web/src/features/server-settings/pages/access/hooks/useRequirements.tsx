import { DiscordURL, getSnowflakeTime, HelpArticle, type DiscoveryRequirements } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import { useStore } from 'zustand';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { goToPage } from '@/features/server-settings/lib/goToPage';
import { ActivityProblems } from '@/features/server-settings/pages/access/components/discovery/ActivityProblems';
import { ContentProblems } from '@/features/server-settings/pages/access/components/discovery/ContentProblems';
import styles from '@/features/server-settings/pages/access/components/discovery/RequirementList.module.css';
import { discoveryStore } from '@/features/server-settings/pages/access/lib/discovery';
import { helpArticle } from '@/shared/lib/helpArticle';

export interface Requirement {
  state: 'met' | 'pending' | 'failed';
  title: string;
  description?: ReactNode;
}

const DAY = 24 * 60 * 60 * 1000;

/** How many members a server needs before Discord can tell how active it is. */
const MEMBERS_FOR_ACTIVITY = 200;

const renderWarning = (children: ReactNode, key: string) => (
  <strong key={key} className={styles.warning}>
    {children}
  </strong>
);

const getSafety = ({ safe_environment: isSafe }: DiscoveryRequirements): Requirement => {
  return isSafe
    ? {
        state: 'met',
        title: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_SAFE),
        description: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_SAFE_DESCRIPTION),
      }
    : {
        state: 'failed',
        title: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_SAFE_FAILING),

        description: intl.format(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_SAFE_DESCRIPTION_FAILING_GUIDELINES, {
          termsURL: DiscordURL.Terms,
          guidelinesURL: helpArticle(HelpArticle.CommunityGuidelines),
        }),
      };
};

const getSize = ({ size: isMet, minimum_size: minimum }: DiscoveryRequirements): Requirement => {
  const minMembers = (minimum ?? 0).toLocaleString(intl.currentLocale);

  return isMet
    ? {
        state: 'met',
        title: intl.formatToPlainString(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_SIZE, { minMembers: minimum ?? 0 }),
      }
    : {
        state: 'failed',
        title: intl.formatToPlainString(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_SIZE_FAIL, { minMembers }),
        description: intl.format(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_SIZE_DESCRIPTION_FAIL, { minMembers }),
      };
};

const getAge = ({ age: isMet, minimum_age: days }: DiscoveryRequirements, guildId: string): Requirement => {
  const minimumGuildAge = Math.ceil((days ?? 0) / 7);

  return isMet
    ? {
        state: 'met',
        title: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_AGE),

        description: intl.formatToPlainString(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_AGE_DESCRIPTION, {
          minimumGuildAge,
        }),
      }
    : {
        state: 'failed',
        title: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_AGE_FAILING),

        description: intl.formatToPlainString(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_AGE_DESCRIPTION_FAILING, {
          minimumGuildAge,

          passDate: intl.data.formatDate(getSnowflakeTime(guildId) + (days ?? 0) * DAY, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
        }),
      };
};

const getActivity = (requirements: DiscoveryRequirements): Requirement => {
  if (requirements.health_score_pending) {
    return {
      state: 'pending',
      title: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_HEALTHY_PENDING),
      description: requirements.size
        ? intl.format(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_HEALTHY_DESCRIPTION_PENDING, {
            checkBackHook: renderWarning,
          })
        : intl.formatToPlainString(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_HEALTHY_DESCRIPTION_PENDING_SIZE, {
            minMembers: MEMBERS_FOR_ACTIVITY,
          }),
    };
  }

  return requirements.healthy
    ? {
        state: 'met',
        title: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_HEALTHY),
        description: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_HEALTHY_DESCRIPTION),
      }
    : {
        state: 'failed',
        title: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_HEALTHY_FAILING),
        description: <ActivityProblems requirements={requirements} />,
      };
};

const getContent = ({ nsfw_properties: problems = {} }: DiscoveryRequirements): Requirement => {
  return Object.keys(problems).length === 0
    ? {
        state: 'met',
        title: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_NSFW_V2),
        description: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_NSFW_DESCRIPTION_V2),
      }
    : {
        state: 'failed',
        title: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_NSFW_FAILING_V2),
        description: <ContentProblems problems={problems} />,
      };
};

const getProtection = ({ protected: isProtected }: DiscoveryRequirements): Requirement => {
  return isProtected
    ? {
        state: 'met',
        title: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_2FA),
        description: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_2FA_DESCRIPTION),
      }
    : {
        state: 'failed',
        title: intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_2FA_FAILING),

        description: intl.format(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_2FA_DESCRIPTION_FAILING, {
          onClick: () => goToPage('safety', 'permissions'),
        }),
      };
};

/** What Discord checked about the open server, and how that went. */
export const useRequirements = (): Requirement[] => {
  const { id } = useOpenGuild();
  const requirements = useStore(discoveryStore, (state) => state.requirements[id]);

  if (!requirements) {
    return [];
  }

  return [
    getSafety(requirements),
    getSize(requirements),
    getAge(requirements, id),
    getActivity(requirements),
    getContent(requirements),
    getProtection(requirements),
  ];
};
