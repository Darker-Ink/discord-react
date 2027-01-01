import { intl, t } from '@discord/i18n';
import {
  DisplayNameEffectDisplayTypes,
  getUserDisplayName,
  Text,
  toDisplayNameStyles,
  UserNameWithEffects,
} from 'discord-mana';
import { useId } from 'react';
import { StyleError, StyleGroup } from '@/features/profile-editor/components/panel/StyleGroup';
import { getClearAction } from '@/features/profile-editor/lib/clearField';
import { describeItem } from '@/features/profile-editor/lib/describeValue';
import { describeNameStyles } from '@/features/profile-editor/lib/describeNameStyles';
import { getFieldState } from '@/features/profile-editor/lib/fieldState';
import { openNameStyles } from '@/features/profile-form/lib/pickers';
import { getShownProfile } from '@/features/profile-form/lib/shownProfile';
import { EditTile } from './EditTile';
import type { TileProps } from './tileProps';
import styles from './NameStyleTile.module.css';

/** The font, effect and colors of the name. */
export const NameStyleTile = ({ form, isDisabled }: TileProps) => {
  const errorId = useId();
  const { shown, isInherited, isChanged } = getFieldState(form, 'nameStyles');
  const { user, member } = getShownProfile(form);
  const name = getUserDisplayName(user, member?.nick);
  const nameStyles = toDisplayNameStyles(shown);
  const description = shown ? describeNameStyles(shown) : '';
  const { errors } = form;
  const error = errors.display_name_font_id ?? errors.display_name_effect_id ?? errors.display_name_colors;

  return (
    <StyleGroup
      isNitro
      title={intl.string(t.USER_PROFILE_EDITING_PANEL_DISPLAY_NAME_STYLE_TITLE)}
      isDisabled={isDisabled}
    >
      <EditTile
        isWide
        isDisabled={isDisabled}
        isEmpty={shown === null}
        label={intl.string(t.USER_PROFILE_EDITING_DISPLAY_NAME_STYLE)}
        actionLabel={intl.string(t.USER_PROFILE_EDITING_CHANGE_DISPLAY_NAME_STYLE_BUTTON)}
        onClick={() => openNameStyles(form.guildId)}
        errorId={error && errorId}
        {...describeItem({
          isSet: shown !== null,
          isInherited,
          isChanged,
          name: description,
          pendingLabel: description,
          currentLabel: description,
        })}
        clear={getClearAction(form, 'nameStyles', {
          remove: intl.string(t.USER_PROFILE_EDITING_REMOVE_DISPLAY_NAME_STYLE_A11Y),
          reset: intl.string(t.USER_PROFILE_EDITING_RESET_DISPLAY_NAME_STYLE_A11Y),
        })}
      >
        {(isHighlighted) => (
          <div className={styles.name} aria-hidden>
            {nameStyles ? (
              <Text variant="heading-xl/semibold">
                <UserNameWithEffects
                  userName={name}
                  displayNameStyles={nameStyles}
                  effectDisplayType={
                    isHighlighted ? DisplayNameEffectDisplayTypes.ANIMATED : DisplayNameEffectDisplayTypes.STATIC
                  }
                  inProfile
                  loop
                />
              </Text>
            ) : (
              <Text variant="heading-xl/semibold" color="text-muted" className={styles.plain}>
                {name}
              </Text>
            )}
          </div>
        )}
      </EditTile>

      <StyleError id={errorId} message={error} />
    </StyleGroup>
  );
};
