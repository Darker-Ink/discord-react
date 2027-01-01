import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Button,
  DiceRive,
  getUserDisplayName,
  Heading,
  LegacyModalCloseButton,
  LegacyModalFooter,
  LegacyModalHeader,
  ModalContent,
  ModalRoot,
  ModalSize,
  tokens,
  Tooltip,
} from 'discord-mana';
import type { PickerProps } from '@/features/profile-editor/components/pickers/PickerModal';
import { useNameStyles } from '@/features/profile-editor/hooks/useNameStyles';
import { useProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { getShownProfile } from '@/features/profile-form/lib/shownProfile';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { ColorSection } from './ColorSection';
import { EffectSection } from './EffectSection';
import { FontSection } from './FontSection';
import { NameStylesPreview } from './NameStylesPreview';
import styles from './NameStylesPicker.module.css';

/** The font, effect and colors of the name. */
export const NameStylesPicker = ({ guildId, transitionState, onClose }: PickerProps) => {
  const form = useProfileForm(useCurrentUser() as User, guildId);
  const hasNitro = useNitroFeature('profileCustomization');
  const picked = useNameStyles(form);
  const { user, member } = getShownProfile(form);

  const apply = () => {
    form.change({ nameStyles: picked.styles });
    void onClose();
  };

  return (
    <ModalRoot transitionState={transitionState} size={ModalSize.LARGE} className={styles.modal}>
      <LegacyModalCloseButton className={styles.close} onClick={() => void onClose()} />

      <ModalContent className={styles.content} scrollbarGutter={false} style={{ overflow: 'hidden auto' }}>
        <div className={styles.options}>
          <LegacyModalHeader separator={false} className={styles.header}>
            <Heading variant="heading-lg/semibold">{intl.string(t.DISPLAY_NAME_STYLES_MODAL_TITLE)}</Heading>
          </LegacyModalHeader>

          <FontSection
            name={getUserDisplayName(user, member?.nick)}
            selectedFont={picked.font}
            onSelect={picked.setFont}
          />

          <EffectSection selectedEffect={picked.effect} textColor={picked.textColor} onSelect={picked.setEffect} />

          <ColorSection
            key={picked.effect}
            effect={picked.effect}
            colors={picked.colors}
            defaultColor={picked.defaultColor}
            onChange={picked.setColors}
          />
        </div>

        <NameStylesPreview form={{ ...form, draft: { ...form.draft, nameStyles: picked.styles } }} />
      </ModalContent>

      <LegacyModalFooter className={styles.footer}>
        <div className={styles.buttons}>
          <Button
            variant="secondary"
            size="md"
            icon={{
              type: 'rive',
              asset: DiceRive,
              riveProps: { dataBinding: { fill: tokens.colors.ICON_STRONG } },
            }}
            text={intl.string(t.DISPLAY_NAME_STYLES_MODAL_SURPRISE_ME)}
            onClick={picked.pickRandom}
          />

          <Tooltip
            text={intl.string(t.DISPLAY_NAME_STYLES_MODAL_DISABLED_APPLY_TOOLTIP)}
            shouldShow={!picked.hasChanges}
          >
            <Button
              fullWidth
              variant="primary"
              size="md"
              text={intl.string(t.APPLY)}
              disabled={!picked.hasChanges || !hasNitro}
              onClick={apply}
            />
          </Tooltip>
        </div>
      </LegacyModalFooter>
    </ModalRoot>
  );
};
