import { intl, t } from '@discord/i18n';
import { StickerIcon, Text, TextButton } from 'discord-mana';
import { openServerSettings } from '@/features/server-settings';
import styles from './NoGuildStickers.module.css';

interface NoGuildStickersProps {
  guildId: string;
  onClose: () => void;
}

/** In place of the stickers of a server that has none, for those who can change that. */
export const NoGuildStickers = ({ guildId, onClose }: NoGuildStickersProps) => (
  <div className={styles.notice}>
    <StickerIcon size="custom" width={20} height={20} color="currentColor" className={styles.icon} />

    <Text variant="body-sm/normal" color="interactive-text-default" className={styles.text}>
      {intl.string(t.STICKER_PICKER_EMPTY_GUILD_UPSELL_NO_STICKERS_DESCRIPTION)}
    </Text>

    <TextButton
      variant="primary"
      text={intl.string(t.STICKER_PICKER_EMPTY_GUILD_UPSELL_NO_STICKERS_CTA)}
      onClick={() => {
        onClose();
        openServerSettings(guildId, 'stickers');
      }}
    />
  </div>
);
