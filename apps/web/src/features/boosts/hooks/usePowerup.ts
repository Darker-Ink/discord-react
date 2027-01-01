import { getBlockingPowerup, getPowerupStatus, type Powerup, type PowerupStatus } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useGuildBoosts } from './useGuildBoosts';

const INACTIVE: PowerupStatus = { type: 'inactive', endsAt: null };

/** How it is with one thing that a server can get for boosts. */
export const usePowerup = (guildId: string, powerup: Powerup) => {
  const { guild, catalog, entitlements, canManage } = useGuildBoosts(guildId);
  const status = guild ? getPowerupStatus(guild, powerup, entitlements) : INACTIVE;
  const isOn = status.type !== 'inactive';
  const blocking = getBlockingPowerup(powerup, isOn, catalog, entitlements);

  const isGiven = status.type === 'level' || status.type === 'free';

  const blockedReason =
    blocking && !isGiven
      ? intl.formatToPlainString(
          isOn ? t.SKILL_TREES_SKILL_DEACTIVATE_DISABLED_REASON : t.SKILL_TREES_SKILL_ACTIVATE_DISABLED_REASON,
          { perk: blocking.title },
        )
      : null;

  return {
    status,
    isOn,
    canManage,

    /** It comes with something else, so it can't be turned off. */
    isGiven,

    /** Why it can't be turned on or off now. */
    blockedReason,

    isBlocked: isGiven || blockedReason !== null,
  };
};
