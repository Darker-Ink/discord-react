import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  ChevronSmallDownIcon,
  ClanGuildIcon,
  Clickable,
  Combobox,
  ComboboxInput,
  ComboboxListbox,
  Dialog,
  GuildTagBadge,
  GuildTagChip,
  Popout,
  SelectOption,
  Text,
  useProfileAssets,
} from 'discord-mana';
import { useRef } from 'react';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { useTagOptions, type TagOption } from '@/features/profile-form/hooks/useTagOptions';
import styles from './TagField.module.css';

const NO_TAG = 'none';
const ICON_SIZE = 20;
const BADGE_SIZE = 14;

interface TagPickerProps {
  options: TagOption[];
  chosenId: string | null;
  onChoose: (guildId: string | null) => void;
}

const TagPicker = ({ options, chosenId, onChoose }: TagPickerProps) => {
  const noTag = { id: NO_TAG, value: NO_TAG, label: intl.string(t.USER_PROFILE_EDITING_NO_SERVER_TAG) };

  const servers = options.map(({ id, name, icon, tag, badge }) => ({
    id,
    value: id,
    label: name,
    leading: <ClanGuildIcon guildId={id} guildName={name} guildIcon={icon} iconSize={ICON_SIZE} />,
    trailing: <GuildTagChip guildId={id} guildTag={tag} guildBadge={badge} />,
  }));

  return (
    <Dialog className={styles.picker} aria-label={intl.string(t.USER_SETTINGS_CHANGE_PRIMARY_GUILD_TAG_LABEL)}>
      <Combobox
        selectionMode="single"
        value={chosenId ?? NO_TAG}
        options={[noTag, ...servers]}
        onSelectionChange={(id) => onChoose(typeof id !== 'string' || id === NO_TAG ? null : id)}
      >
        <ComboboxInput label={intl.string(t.SEARCH)} hideLabel placeholder={intl.string(t.SEARCH)} autoFocus />

        <ComboboxListbox
          renderListItem={(option) =>
            option.id === NO_TAG ? (
              <Text variant="body-md/normal" color="input-placeholder-text-default" className={styles.noTag}>
                {option.label}
              </Text>
            ) : (
              <SelectOption {...option} />
            )
          }
        />
      </Combobox>
    </Dialog>
  );
};

/** The tag of a server next to the name, and a list of the others. Only for who has one to choose. */
export const TagField = ({ form }: { form: ProfileForm }) => {
  const ref = useRef<HTMLDivElement>(null);
  const assets = useProfileAssets();
  const { options, chosenId } = useTagOptions(form);
  const chosen = options.find(({ id }) => id === chosenId);

  if (options.length === 0) {
    return null;
  }

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      renderPopout={({ closePopout }) => (
        <TagPicker
          options={options}
          chosenId={chosenId}
          onChoose={(tagGuildId) => {
            form.change({ tagGuildId });
            closePopout();
          }}
        />
      )}
    >
      {(popoutProps) => (
        <Clickable
          {...popoutProps}
          innerRef={ref}
          className={clsx(styles.button, !chosen && styles.empty)}
          aria-haspopup="dialog"
          aria-label={
            chosen
              ? intl.formatToPlainString(t.GUILD_SETTINGS_TAG_PREVIEW_A11Y, { tag: chosen.tag })
              : intl.string(t.USER_SETTINGS_GUILD_TAG_TITLE)
          }
        >
          <Text
            tag="span"
            variant="body-xs/normal"
            color={chosen ? 'text-default' : 'input-placeholder-text-default'}
            className={styles.tag}
          >
            {chosen?.badge && (
              <GuildTagBadge
                src={assets.guildTagBadgeURL({ guildId: chosen.id, badge: chosen.badge, size: BADGE_SIZE })}
                size={BADGE_SIZE}
                className={styles.badge}
                aria-hidden
              />
            )}

            {chosen ? chosen.tag : intl.string(t.USER_SETTINGS_GUILD_TAG_TITLE)}
            <ChevronSmallDownIcon size="xs" color="currentColor" className={styles.chevron} />
          </Text>
        </Clickable>
      )}
    </Popout>
  );
};
