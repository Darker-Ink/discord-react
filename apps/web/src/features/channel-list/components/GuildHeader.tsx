import type { Guild } from '@discord-react/core';
import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, GuildBadge, Popout, Text } from 'discord-mana';
import { useRef, useState, type Ref } from 'react';
import { GuildMenu } from '@/shared/components/GuildMenu';
import { getGuildBannerURL } from '@/shared/lib/cdn';
import styles from './GuildHeader.module.css';

const BANNER_SIZE = 480;

interface GuildHeaderProps {
  guild: Guild;
  isScrolled: boolean;
  ref: Ref<HTMLElement>;
}

/** The name of the server, over its banner if it has one. Clicking it opens the menu of the server. */
export const GuildHeader = ({ guild, isScrolled, ref }: GuildHeaderProps) => {
  const buttonRef = useRef<HTMLElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const banner = getGuildBannerURL(guild, BANNER_SIZE, isHovered);

  return (
    <header
      ref={ref}
      className={clsx(styles.header, banner && styles.withBanner, isScrolled && styles.scrolled)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {banner && (
        <>
          <div className={styles.banner}>
            <img className={styles.image} src={banner} alt="" />
          </div>

          <div className={styles.glass} />
        </>
      )}

      <Popout
        targetElementRef={buttonRef}
        position="bottom"
        align="center"
        renderPopout={({ closePopout }) => <GuildMenu guildId={guild.id} onClose={closePopout} />}
      >
        {(popoutProps) => (
          <Clickable
            {...popoutProps}
            innerRef={buttonRef}
            className={styles.button}
            aria-label={`${guild.name}, server actions`}
          >
            <GuildBadge
              guild={{
                id: guild.id,
                features: guild.features,
                premiumTier: guild.premium_tier,
                premiumSubscriberCount: guild.premium_subscription_count ?? 0,
              }}
              tooltipColor="primary"
              tooltipPosition="bottom"
            />

            <Text className={styles.name} variant="body-md/semibold" color="none" lineClamp={1}>
              {guild.name}
            </Text>

            <ChevronSmallDownIcon className={styles.arrow} size="xs" color="currentColor" />
          </Clickable>
        )}
      </Popout>
    </header>
  );
};
