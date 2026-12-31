import { useMemo, type ReactNode } from 'react';
import { appearance, profiles } from '@discord-react/settings';
import { AppRoot, DisplayNameStylesContext, EmojiProvider } from 'discord-mana';

interface ProvidersProps {
  children: ReactNode;
}

/** Everything the whole app needs around it, set up from the settings. */
export const Providers = ({ children }: ProvidersProps) => {
  const theme = appearance.use('theme');
  const density = appearance.use('density');
  const saturation = appearance.use('saturation');
  const reducedMotion = appearance.use('reducedMotion');

  const displayNameStyles = profiles.use('displayNameStyles');
  const displayNameStylesContext = useMemo(() => ({ enabled: displayNameStyles }), [displayNameStyles]);

  return (
    <AppRoot theme={theme} density={density} saturation={saturation / 100} reducedMotion={reducedMotion}>
      <EmojiProvider>
        <DisplayNameStylesContext.Provider value={displayNameStylesContext}>
          {children}
        </DisplayNameStylesContext.Provider>
      </EmojiProvider>
    </AppRoot>
  );
};
