import type { Powerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ExpressiveModal, Text, type GraphicProps, type ModalRenderProps } from 'discord-mana';
import { configurePowerup } from '@/features/boosts/lib/configurePowerup';
import { getLevelGraphic } from '@/features/boosts/lib/levelGraphics';
import { isConfigurable } from '@/features/boosts/lib/powerupKinds';

interface PowerupEnabledModalProps extends ModalRenderProps {
  guildId: string;
  powerup: Powerup;
}

const getGraphic = ({ type, skuId, animatedImageUrl, staticImageUrl }: Powerup): GraphicProps => {
  return type === 'level'
    ? getLevelGraphic(skuId)
    : { type: 'image', src: animatedImageUrl ?? staticImageUrl ?? '', aspectRatio: '16/9' };
};

/** After a server got something for its boosts. */
export const PowerupEnabledModal = ({ guildId, powerup, onClose, transitionState }: PowerupEnabledModalProps) => {
  const hasSettings = isConfigurable(powerup);

  return (
    <ExpressiveModal
      transitionState={transitionState}
      onClose={() => void onClose()}
      graphic={getGraphic(powerup)}
      title={intl.formatToPlainString(t.SKILL_TREES_SKILL_ACTIVATED_TITLE, { perkName: powerup.title })}
      actions={[
        {
          text: intl.string(hasSettings ? t.SKILL_TREES_SKILL_CONFIGURE : t.CLOSE),
          variant: 'primary',
          size: 'md',

          onClick: () => {
            if (hasSettings) {
              configurePowerup(guildId, powerup.skuId);
            }

            void onClose();
          },
        },
      ]}
    >
      {hasSettings && (
        <Text variant="body-md/normal">
          {intl.formatToPlainString(t.SKILL_TREES_SKILL_ACTIVATED_DESCRIPTION, { perkName: powerup.title })}
        </Text>
      )}
    </ExpressiveModal>
  );
};
