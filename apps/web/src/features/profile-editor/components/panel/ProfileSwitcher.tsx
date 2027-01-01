import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { ChevronSmallDownIcon, Clickable, Listbox, Popout, Text, tokens, type ListboxOption } from 'discord-mana';
import { isValidElement, useRef } from 'react';
import { useProfilePlaces } from '@/features/profile-editor/hooks/useProfilePlaces';
import styles from './ProfileSwitcher.module.css';

type PlaceOption = ListboxOption<string | null>;

const PlaceRow = ({ label, description, leading }: PlaceOption) => (
  <div className={styles.place}>
    <div className={styles.icon}>{isValidElement(leading) && leading}</div>

    <div className={styles.names}>
      <Text variant="body-md/normal" color="currentColor" lineClamp={1}>
        {label}
      </Text>

      {description && (
        <Text variant="body-xs/normal" color="text-subtle" lineClamp={1}>
          {description}
        </Text>
      )}
    </div>
  </div>
);

interface ProfileSwitcherProps {
  /** Null for the main profile. */
  selectedId: string | null;

  originGuildId: string | null;
  isDisabled: boolean;
  onSelect: (guildId: string | null) => void;
}

/** Goes from the main profile to the one in a server, and back. */
export const ProfileSwitcher = ({ selectedId, originGuildId, isDisabled, onSelect }: ProfileSwitcherProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const places = useProfilePlaces(originGuildId);
  const selected = places.find(({ value }) => value === selectedId) ?? places[0];

  return (
    <div className={styles.container}>
      <Popout
        targetElementRef={ref}
        position="bottom"
        align="left"
        spacing={4}
        renderPopout={({ closePopout }) => (
          <div className={styles.list}>
            <Listbox
              items={places}
              selectedItems={[selected]}
              maxVisibleItems={5}
              typeahead
              renderListItem={(place) => <PlaceRow {...place} />}
              onSelectionChange={([place]) => {
                closePopout();

                if (place && place.value !== selectedId) {
                  onSelect(place.value);
                }
              }}
            />
          </div>
        )}
      >
        {({ onClick, ...props }) => (
          <Clickable
            {...props}
            innerRef={ref}
            className={clsx(styles.button, isDisabled && styles.disabled)}
            role="combobox"
            aria-haspopup="listbox"
            aria-label={`${intl.string(t.USER_PROFILE_SELECT_PROFILE_LABEL)} ${selected.label}`}
            aria-disabled={isDisabled}
            tabIndex={isDisabled ? -1 : 0}
            onClick={isDisabled ? undefined : onClick}
          >
            {selected.value !== null && isValidElement(selected.leading) && selected.leading}

            <Text
              variant="body-md/medium"
              color={isDisabled ? 'text-muted' : 'text-strong'}
              lineClamp={1}
              className={styles.label}
            >
              {selected.label}
            </Text>

            <ChevronSmallDownIcon
              size="sm"
              className={styles.chevron}
              color={isDisabled ? tokens.colors.ICON_MUTED.css : tokens.colors.ICON_DEFAULT.css}
            />
          </Clickable>
        )}
      </Popout>
    </div>
  );
};
