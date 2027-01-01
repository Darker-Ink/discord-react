import { useMemo, type ReactNode } from 'react';
import { useIntlRevision } from '@discord/i18n';
import { accessibility, appearance } from '@discord/settings';
import {
  AppRoot,
  DecorationsContext,
  DisplayNameStylesContext,
  EmojiProvider,
  MediaContextProvider,
  MessageTimestampContext,
} from 'discord-mana';
import { useLocation } from 'wouter';
import { ManaLanguage, useManaLanguage } from '@/features/language';
import { renderGifFavoriteButton } from '@/features/gifs';
import { renderMessageSticker } from '@/features/stickers';
import { renderTextFile } from '@/features/text-files';
import { useClientTheme } from '@/features/themes';
import { useDensity } from '@/shared/hooks/useDensity';
import { getEmojiImage } from '@/shared/lib/emojiImages';
import { getEmojiSprite } from '@/shared/lib/emojiSheets';
import { LOGIN_PATH, REGISTER_PATH } from '@/shared/lib/routes';
import { useAccessibilityProps } from './useAccessibilityProps';
import { useMediaSettings } from './useMediaSettings';
import { useShownDecorations } from './useShownDecorations';
import { useTimestampDisplay } from './useTimestampDisplay';
import { PLATFORM } from './window/platform';

/** People come here to fill in a form. */
const FORM_PATHS = new Set([LOGIN_PATH, REGISTER_PATH]);

interface ProvidersProps {
  children: ReactNode;
}

/** Everything the whole app needs around it, set up from the settings. */
export const Providers = ({ children }: ProvidersProps) => {
  const [path] = useLocation();
  const theme = appearance.use('theme');
  const clientTheme = useClientTheme();
  const density = useDensity();
  const accessibilityProps = useAccessibilityProps();
  const mediaSettings = useMediaSettings();
  const intlRevision = useIntlRevision();
  const manaLanguage = useManaLanguage();

  const timestampDisplay = useTimestampDisplay();

  const decorations = useShownDecorations();
  const displayNameStyles = accessibility.use('displayNameStyles');
  const displayNameStylesContext = useMemo(() => ({ enabled: displayNameStyles }), [displayNameStyles]);

  return (
    // Outside of AppRoot, which renders the modals.
    <ManaLanguage>
      <MediaContextProvider
        renderTextFile={renderTextFile}
        renderSticker={renderMessageSticker}
        renderGifFavoriteButton={renderGifFavoriteButton}
        {...mediaSettings}
      >
        <EmojiProvider getImage={getEmojiImage} getSprite={getEmojiSprite}>
          <DisplayNameStylesContext.Provider value={displayNameStylesContext}>
            <DecorationsContext value={decorations}>
              <MessageTimestampContext value={timestampDisplay}>
                <AppRoot
                  key={intlRevision}
                  theme={theme}
                  clientTheme={clientTheme}
                  density={density}
                  platform={PLATFORM}
                  isFirstTabMoving={FORM_PATHS.has(path)}
                  {...accessibilityProps}
                  manaContext={manaLanguage}
                >
                  {children}
                </AppRoot>
              </MessageTimestampContext>
            </DecorationsContext>
          </DisplayNameStylesContext.Provider>
        </EmojiProvider>
      </MediaContextProvider>
    </ManaLanguage>
  );
};
