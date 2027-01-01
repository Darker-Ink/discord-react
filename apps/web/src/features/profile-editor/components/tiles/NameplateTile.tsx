import { intl, t } from '@discord/i18n';
import { useId } from 'react';
import { StyleError, StyleGroup } from '@/features/profile-editor/components/panel/StyleGroup';
import { getClearAction } from '@/features/profile-editor/lib/clearField';
import { describeItem } from '@/features/profile-editor/lib/describeValue';
import { getFieldState } from '@/features/profile-editor/lib/fieldState';
import { NameplateRow } from '@/features/profile-form/components/NameplateRow';
import { openNameplates } from '@/features/profile-form/lib/pickers';
import { getShownProfile } from '@/features/profile-form/lib/shownProfile';
import { useCollectibleProduct } from '@/shared/hooks/useProfileCollectibles';
import { EditTile } from './EditTile';
import type { TileProps } from './tileProps';
import styles from './NameplateTile.module.css';

export const NameplateTile = ({ form, isDisabled }: TileProps) => {
  const errorId = useId();
  const { shown, isInherited, isChanged } = getFieldState(form, 'nameplate');
  const product = useCollectibleProduct(shown?.sku_id);
  const title = intl.string(t.USER_SETTINGS_NAMEPLATE);
  const error = form.errors.nameplate ?? form.errors.nameplate_sku_id;

  return (
    <StyleGroup title={title} isDisabled={isDisabled}>
      <EditTile
        isWide
        isDisabled={isDisabled}
        isEmpty={shown === null}
        label={title}
        actionLabel={intl.string(t.USER_SETTINGS_COLLECTIBLES_CHANGE_NAMEPLATE)}
        onClick={() => openNameplates(form.guildId)}
        errorId={error && errorId}
        {...describeItem({
          isSet: shown !== null,
          isInherited,
          isChanged,
          name: product?.name,
          pendingLabel: intl.string(t.USER_PROFILE_EDITING_PENDING_NAMEPLATE_A11Y),
          currentLabel: intl.string(t.USER_PROFILE_EDITING_CURRENT_NAMEPLATE_A11Y),
        })}
        clear={getClearAction(form, 'nameplate', {
          remove: intl.string(t.USER_SETTINGS_COLLECTIBLES_REMOVE_NAMEPLATE),
          reset: intl.string(t.USER_PROFILE_EDITING_RESET_NAMEPLATE_A11Y),
        })}
      >
        {(isHighlighted) => (
          <NameplateRow
            className={styles.row}
            shown={getShownProfile(form)}
            isHighlighted={isHighlighted}
            isPlaceholder={shown === null || !isHighlighted}
          />
        )}
      </EditTile>

      <StyleError id={errorId} message={error} />
    </StyleGroup>
  );
};
