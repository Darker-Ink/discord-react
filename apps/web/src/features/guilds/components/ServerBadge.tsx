import { intl, t } from '@discord-react/intl';
import { GuildFeature } from 'discord-api-types/v10';
import { CheckmarkSmallIcon, FlowerStarContainer, PartnerIcon, Tooltip, tokens } from 'discord-mana';

const { BRAND_500, GREEN_360, WHITE } = tokens.unsafe_rawColors;

const getBadge = (features: string[]) => {
  const isPartnered = features.includes(GuildFeature.Partnered);

  if (features.includes(GuildFeature.Verified)) {
    return {
      name: isPartnered ? intl.string(t.GUILD_VERIFIED_AND_PARTNERED) : intl.string(t.GUILD_VERIFIED),
      color: GREEN_360,
      icon: CheckmarkSmallIcon,
    };
  }

  return isPartnered ? { name: intl.string(t.GUILD_PARTNERED), color: BRAND_500, icon: PartnerIcon } : null;
};

interface ServerBadgeProps {
  /** The server's features. */
  features: string[];

  className?: string;
}

/** Shows that a server is verified or a partner of Discord. Other servers have none. */
export const ServerBadge = ({ features, className }: ServerBadgeProps) => {
  const badge = getBadge(features);

  if (!badge) {
    return null;
  }

  const Icon = badge.icon;

  return (
    <span className={className}>
      <Tooltip text={badge.name} aria-label={badge.name}>
        <div>
          <FlowerStarContainer color={badge.color.css}>
            <Icon size="custom" width={10} height={10} color={WHITE.css} />
          </FlowerStarContainer>
        </div>
      </Tooltip>
    </span>
  );
};
