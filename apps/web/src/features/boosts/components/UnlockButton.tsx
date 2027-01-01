import { intl, t } from '@discord/i18n';
import { Button, type ButtonProps } from 'discord-mana';
import { useUnlock } from '@/features/boosts/hooks/useUnlock';

interface UnlockButtonProps extends Pick<ButtonProps, 'size' | 'variant' | 'fullWidth'> {
  guildId: string;

  /** From `PowerupSku`. */
  skuId: string;

  /** When it doesn't say "Unlock with Boosting". */
  text?: string;
}

/** Shows what the server can get for boosts to use something that's locked. */
export const UnlockButton = ({
  guildId,
  skuId,
  text = intl.string(t.PREMIUM_GUILD_UNLOCK_WTH_BOOSTING_CTA),
  ...props
}: UnlockButtonProps) => {
  const unlock = useUnlock(guildId, skuId);

  return <Button {...props} disabled={!unlock} text={text} onClick={unlock} />;
};
