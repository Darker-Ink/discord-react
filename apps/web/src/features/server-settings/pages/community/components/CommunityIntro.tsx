import { HelpArticle, Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AnalyticsIcon, Button, CircleInformationIcon, Heading, Text, tokens, Tooltip } from 'discord-mana';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { getGuildChannels } from '@/shared/lib/guildData';
import { helpArticle } from '@/shared/lib/helpArticle';
import { AdminTooltip } from './AdminTooltip';
import styles from './CommunityIntro.module.css';
import { ExampleServers } from './ExampleServers';
import { FeatureCard } from './FeatureCard';

const { unsafe_rawColors: colors } = tokens;

/** The colors that have a CSS variable don't have this one. */
const PARTNER_BLUE = '#4087ed';

const renderFeature = (children: React.ReactNode) => <strong className={styles.feature}>{children}</strong>;

const InsightsInfo = () => {
  const text = intl.string(t.GUILD_SETTINGS_COMMUNITY_INTRO_UPSELL_ANALYTICS_TOOLTIP);

  return (
    <Tooltip text={text} ariaHidden>
      <span tabIndex={0} role="img" aria-label={text} className={styles.info}>
        <CircleInformationIcon size="xs" color="currentColor" className={styles.infoIcon} />
      </span>
    </Tooltip>
  );
};

/** What a community is, with the button that turns the server into one. */
export const CommunityIntro = ({ guild }: { guild: Guild }) => {
  const isAdmin = useGuildPermissions(guild.id).can(Permissions.Administrator);

  const enable = () => {
    const everyoneRole = guild.roles[guild.id];

    if (everyoneRole) {
      serverSettingsModals.enableCommunity.open({ guild, everyoneRole, channels: getGuildChannels(guild.id) });
    }
  };

  return (
    <div className={styles.page}>
      <ExampleServers />
      <Heading variant="heading-xl/semibold">{intl.string(t.GUILD_SETTINGS_COMMUNITY_INTRO_HEADER)}</Heading>

      <Text variant="body-md/normal" color="text-default" className={styles.text}>
        {intl.format(t.GUILD_SETTINGS_COMMUNITY_INTRO_BODY_WITH_HELP_ARTICLE, {
          helpdeskArticle: helpArticle(HelpArticle.ServerTypes),
        })}
      </Text>

      <AdminTooltip isAdmin={isAdmin}>
        <div className={styles.button}>
          <Button
            text={intl.string(t.GUILD_SETTINGS_COMMUNITY_ENABLE_COMMUNITY)}
            disabled={!isAdmin}
            onClick={enable}
          />
        </div>
      </AdminTooltip>

      <hr className={styles.line} />

      <Text variant="body-sm/normal" color="text-default">
        {intl.string(t.GUILD_SETTINGS_COMMUNITY_INTRO_DETAILS)}
      </Text>

      <Text variant="body-sm/normal" color="text-default" className={styles.text}>
        {intl.format(t.GUILD_SETTINGS_COMMUNITY_INTRO_LEARN_MORE, {
          helpdeskArticle: helpArticle(HelpArticle.Community),
        })}
      </Text>

      <div className={styles.features}>
        <FeatureCard
          icon={AnalyticsIcon}
          color={colors.GREEN_360.css}
          title={intl.string(t.GUILD_SETTINGS_COMMUNITY_INTRO_UPSELL_DISCOVERY_HEADER)}
        >
          {intl.format(t.GUILD_SETTINGS_COMMUNITY_INTRO_UPSELL_DISCOVERY_BODY, { featureHook: renderFeature })}
        </FeatureCard>

        <FeatureCard
          icon={AnalyticsIcon}
          color={PARTNER_BLUE}
          title={intl.string(t.GUILD_SETTINGS_COMMUNITY_INTRO_UPSELL_ANALYTICS_HEADER)}
        >
          {intl.format(t.GUILD_SETTINGS_COMMUNITY_INTRO_UPSELL_ANALYTICS_BODY, {
            featureHook: renderFeature,
            infoHook: () => <InsightsInfo />,
          })}
        </FeatureCard>

        <FeatureCard
          icon={CircleInformationIcon}
          color={colors.RED_360.css}
          title={intl.string(t.GUILD_SETTINGS_COMMUNITY_INTRO_UPSELL_STAY_INFORMED_HEADER)}
        >
          {intl.string(t.GUILD_SETTINGS_COMMUNITY_INTRO_UPSELL_STAY_INFORMED_BODY)}
        </FeatureCard>
      </div>
    </div>
  );
};
