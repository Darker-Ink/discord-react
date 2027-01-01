import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChannelTextArea, HiddenVisually } from 'discord-mana';
import { useId, useMemo } from 'react';
import type { ProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { createResolvers } from '@/shared/lib/resolvers';
import { ProfileSection } from './ProfileSection';
import styles from './AboutMeSection.module.css';

interface AboutMeSectionProps {
  form: ProfileForm;
  error?: string;
  isNitro?: boolean;
  isDisabled?: boolean;
  placeholder?: string;
}

const keepText = () => Promise.resolve({ shouldClear: false, shouldRefocus: true });

export const AboutMeSection = ({ form, error, isNitro, isDisabled, placeholder }: AboutMeSectionProps) => {
  const { draft, saved, guildId, change } = form;
  const titleId = useId();
  const limitId = useId();
  const emojiPicker = useEmojiPicker();
  const resolvers = useMemo(() => createResolvers(guildId), [guildId]);

  return (
    <ProfileSection
      title={intl.string(t.USER_PROFILE_BIO)}
      titleId={titleId}
      description={intl.string(t.USER_SETTINGS_ABOUT_ME_DESCRIPTION)}
      error={error}
      isNitro={isNitro}
      isDisabled={isDisabled}
    >
      <ChannelTextArea
        type="PROFILE_BIO_INPUT"
        aria-labelledby={titleId}
        aria-describedby={limitId}
        className={styles.field}
        innerClassName={styles.text}
        value={draft.bio ?? saved.bio}
        placeholder={placeholder}
        maxCharacterCount={MaxLength.AboutMe}
        showRemainingCharsAfterCount={MaxLength.AboutMe}
        emojiPickerProps={emojiPicker}
        resolvers={resolvers}
        onChange={(bio) => change({ bio })}
        onSubmit={keepText}
      />

      <HiddenVisually id={limitId}>{intl.format(t.MAXIMUM_LENGTH, { maxLength: MaxLength.AboutMe })}</HiddenVisually>
    </ProfileSection>
  );
};
