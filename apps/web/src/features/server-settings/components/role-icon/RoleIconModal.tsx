import { clsx } from 'clsx';
import {
  EmojiIntention,
  EmojiPicker,
  ModalRoot,
  Tabs,
  showToast,
  type EmojiPickerSelectedEmoji,
  type ModalRenderProps,
} from 'discord-mana';
import { intl, t } from '@discord/i18n';
import { getEmojiFileURL } from '@/shared/lib/cdn';
import { errorMessage } from '@/features/modals';
import { readDataUri } from '@/shared/lib/readDataUri';
import { useDefaultChannel } from '@/shared/hooks/useDefaultChannel';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import styles from './RoleIconModal.module.css';
import { RoleIconUpload } from './RoleIconUpload';

/** A role's icon is an image, as a data URI, or a standard emoji. */
export type RoleIcon = { icon: string; unicode_emoji: null } | { icon: null; unicode_emoji: string };

interface RoleIconModalProps extends ModalRenderProps {
  guildId: string;
  onSelect: (icon: RoleIcon) => void;
}

/** Custom emoji can't be used as is, so their image becomes the icon. */
const toRoleIcon = async ({ id, name }: EmojiPickerSelectedEmoji): Promise<RoleIcon> => {
  if (!id) {
    return { icon: null, unicode_emoji: name };
  }

  const response = await fetch(getEmojiFileURL(id, 'png', 48));

  return { icon: await readDataUri(await response.blob()), unicode_emoji: null };
};

/** Picks the icon next to the names of a role's members: an image or an emoji. */
export const RoleIconModal = ({ guildId, onSelect, transitionState, onClose }: RoleIconModalProps) => {
  const picker = useEmojiPicker(useDefaultChannel(guildId));

  const select = (icon: RoleIcon) => {
    onSelect(icon);
    onClose();
  };

  const selectEmoji = async (emoji: EmojiPickerSelectedEmoji) => {
    try {
      select(await toRoleIcon(emoji));
    } catch (error) {
      showToast({ text: errorMessage(error), variant: 'critical' });
    }
  };

  return (
    <ModalRoot
      transitionState={transitionState}
      size="dynamic"
      className={styles.modal}
      aria-label={intl.string(t.EXPRESSION_PICKER)}
    >
      <Tabs
        aria-label={intl.string(t.EXPRESSION_PICKER)}
        items={[
          {
            id: 'upload',
            label: intl.string(t.ROLE_ICON_TAB_UPLOAD_IMAGE),

            panel: () => (
              <div className={styles.panel}>
                <RoleIconUpload onUpload={(icon) => select({ icon, unicode_emoji: null })} />
              </div>
            ),
          },
          {
            id: 'emoji',
            label: intl.string(t.ROLE_ICON_TAB_EMOJI),

            panel: () => (
              <div className={clsx(styles.panel, styles.emoji)}>
                <EmojiPicker
                  {...picker}
                  hasTabWrapper
                  pickerIntention={EmojiIntention.COMMUNITY_CONTENT}
                  guildId={guildId}
                  onSelectEmoji={({ emoji }) => void selectEmoji(emoji)}
                />
              </div>
            ),
          },
        ]}
      />
    </ModalRoot>
  );
};
