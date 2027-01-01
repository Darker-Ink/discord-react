import { useMemo, type ReactNode } from 'react';
import { useIntlRevision } from '@discord-react/intl';
import { appearance, profiles } from '@discord-react/settings';
import { AppRoot, DisplayNameStylesContext, EmojiProvider, MediaContextProvider } from 'discord-mana';
import { useLocation } from 'wouter';
import { ManaLanguage, useManaLanguage } from '@/features/language';
import { renderTextFile } from '@/features/text-files';
import { useClientTheme } from '@/features/themes';
import { LOGIN_PATH, REGISTER_PATH } from '@/shared/lib/routes';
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
  const density = appearance.use('density');
  const saturation = appearance.use('saturation');
  const reducedMotion = appearance.use('reducedMotion');
  const intlRevision = useIntlRevision();
  const manaLanguage = useManaLanguage();

  const displayNameStyles = profiles.use('displayNameStyles');
  const displayNameStylesContext = useMemo(() => ({ enabled: displayNameStyles }), [displayNameStyles]);

  return (
    // Outside of AppRoot, which renders the modals.
    <ManaLanguage>
      <MediaContextProvider renderTextFile={renderTextFile}>
        <EmojiProvider>
          <DisplayNameStylesContext.Provider value={displayNameStylesContext}>
            <AppRoot
              key={intlRevision}
              theme={theme}
              clientTheme={clientTheme}
              density={density}
              platform={PLATFORM}
              isFirstTabMoving={FORM_PATHS.has(path)}
              saturation={saturation / 100}
              reducedMotion={reducedMotion}
              manaContext={manaLanguage}
            >
              {children}
            </AppRoot>
          </DisplayNameStylesContext.Provider>
        </EmojiProvider>
      </MediaContextProvider>
    </ManaLanguage>
  );
};
