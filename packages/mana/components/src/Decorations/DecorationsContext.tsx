import { createContext, useContext } from 'react';

/** What's drawn on top of plain names, roles, reactions and text. Discord always shows all of it. */
export interface Decorations {
  nameFonts: boolean;
  /** The colors of display name styles too. */
  nameEffects: boolean;
  roleIcons: boolean;
  /** Without them a role has only its first color. */
  roleGradients: boolean;
  /** Without it super reactions look like the others. */
  superReactions: boolean;
  /** In messages with nothing but emoji. */
  jumboEmoji: boolean;
}

export const ALL_DECORATIONS: Decorations = {
  nameFonts: true,
  nameEffects: true,
  roleIcons: true,
  roleGradients: true,
  superReactions: true,
  jumboEmoji: true,
};

/** Leaves decorations out of everything inside. */
export const DecorationsContext = createContext<Decorations>(ALL_DECORATIONS);

DecorationsContext.displayName = 'DecorationsContext';

export const useDecorations = () => useContext(DecorationsContext);
