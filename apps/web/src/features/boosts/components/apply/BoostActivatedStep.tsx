import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ExpressiveModal, Text, type GraphicProps } from 'discord-mana';
import picture from '@/features/boosts/assets/boost-activated.png';
import styles from './BoostActivatedStep.module.css';
import type { StepProps } from './types';

const GRAPHIC: GraphicProps = { type: 'image', src: picture, aspectRatio: '16/9' };

interface BoostActivatedStepProps extends StepProps {
  guild: Guild;
  count: number;
  isTransfer: boolean;
}

export const BoostActivatedStep = ({ guild, count, isTransfer, onClose, transitionState }: BoostActivatedStepProps) => (
  <ExpressiveModal
    transitionState={transitionState}
    onClose={onClose}
    graphic={GRAPHIC}
    title={intl.string(isTransfer ? t.PREMIUM_GUILD_BOOST_TRANSFERRED_TITLE : t.PREMIUM_GUILD_BOOST_ACTIVATED_TITLE)}
    actions={[
      {
        variant: 'primary',
        text: intl.string(t.GUILD_SUBSCRIPTION_PURCHASE_MODAL_ACTIVATED_CLOSE_BUTTON),
        onClick: onClose,
      },
    ]}
  >
    <Text className={styles.text} variant="body-md/normal">
      {isTransfer
        ? intl.format(t.PREMIUM_GUILD_BOOST_TRANSFERRED_DESCRIPTION, { guildName: guild.name })
        : intl.format(t.PREMIUM_GUILD_BOOST_ACTIVATED_DESCRIPTION, {
            guildName: guild.name,
            guildSubscriptionQuantity: count,
          })}
    </Text>
  </ExpressiveModal>
);
