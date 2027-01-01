import { intl, t } from '@discord/i18n';
import type { ProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { openNameStyles } from '@/features/settings/pages/profiles/lib/pickers';
import { isEquipped } from '@/features/settings/pages/profiles/lib/isEquipped';
import { ChangeRemoveSection } from './ChangeRemoveSection';

interface NameStylesSectionProps {
  form: ProfileForm;
  className?: string;
  isDisabled?: boolean;
}

/** The font, effect and colors of the name. */
export const NameStylesSection = ({ form, className, isDisabled }: NameStylesSectionProps) => (
  <ChangeRemoveSection
    className={className}
    title={intl.string(t.DISPLAY_NAME_STYLES_SECTION_TITLE)}
    isNitro
    isDisabled={isDisabled}
    changeText={intl.string(t.DISPLAY_NAME_STYLES_CHANGE)}
    onChange={() => openNameStyles(form.guildId)}
    removeText={intl.string(form.guildId ? t.DISPLAY_NAME_STYLES_USE_DEFAULT : t.DISPLAY_NAME_STYLES_REMOVE)}
    onRemove={isEquipped(form, 'nameStyles') ? () => form.change({ nameStyles: null }) : undefined}
  />
);
