import { intl, t } from '@discord/i18n';
import { useId } from 'react';
import { StyleError, StyleGroup } from '@/features/profile-editor/components/panel/StyleGroup';
import { BannerTile } from './BannerTile';
import { ThemeColorsTile } from './ThemeColorsTile';
import type { TileProps } from './tileProps';

/** The two colors of the profile, and its banner. */
export const ThemeTiles = ({ form, isDisabled }: TileProps) => {
  const errorId = useId();
  const { banner: error } = form.errors;

  return (
    <StyleGroup isNitro title={intl.string(t.USER_PROFILE_EDITING_PANEL_THEME_AND_BANNER)} isDisabled={isDisabled}>
      <ThemeColorsTile form={form} isDisabled={isDisabled} />
      <BannerTile form={form} isDisabled={isDisabled} errorId={error && errorId} />
      <StyleError id={errorId} message={error} />
    </StyleGroup>
  );
};
