import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ExpressiveModal, GuildIcon, Mask, MaskIDs, type ModalRenderProps } from 'discord-mana';
import welcome from '@/features/previews/assets/welcome.svg';
import styles from './WelcomeModal.module.css';

const ICON_SIZE = 64;

interface WelcomeModalProps extends ModalRenderProps {
  guild: Guild;
}

const Artwork = ({ guild }: { guild: Guild }) => (
  <div className={styles.graphic}>
    <img className={styles.artwork} src={welcome} alt="" aria-hidden />

    <div className={styles.icon}>
      <Mask className={styles.mask} mask={MaskIDs.SQUIRCLE} width={ICON_SIZE} height={ICON_SIZE}>
        <GuildIcon className={styles.guildIcon} guild={guild} size={GuildIcon.Sizes.LARGER} aria-hidden />
      </Mask>
    </div>
  </div>
);

/** After a server accepted the request to join it. */
export const WelcomeModal = ({ guild, ...props }: WelcomeModalProps) => (
  <ExpressiveModal
    {...props}
    graphic={{ type: 'custom', content: <Artwork guild={guild} /> }}
    title={intl.formatToPlainString(t.MEMBER_VERIFICATION_APPROVED_APPLICATION_MODAL_WELCOME_TITLE, {
      guildName: guild.name,
    })}
    subtitle={intl.string(t.MEMBER_VERIFICATION_APPROVED_APPLICATION_MODAL_WELCOME_BODY)}
  />
);
