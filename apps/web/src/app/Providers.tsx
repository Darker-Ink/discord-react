import { useMemo, type ReactNode } from 'react';
import { appearance, profiles } from '@discord-react/settings';
import { AppRoot, DisplayNameStylesContext, EmojiProvider } from 'discord-mana';

/** Everything the whole app needs around it, set up from the settings. */
export const Providers = ({ children }: { children: ReactNode }) => {
  const displayNameStyles = profiles.use('displayNameStyles');
  const displayNameStylesContext = useMemo(() => ({ enabled: displayNameStyles }), [displayNameStyles]);
  return (
    <AppRoot
      theme={appearance.use('theme')}
      density={appearance.use('density')}
      saturation={appearance.use('saturation') / 100}
      reducedMotion={appearance.use('reducedMotion')}
    >
      <EmojiProvider>
        <DisplayNameStylesContext.Provider value={displayNameStylesContext}>
          {children}
        </DisplayNameStylesContext.Provider>
      </EmojiProvider>
    </AppRoot>
  );
};
