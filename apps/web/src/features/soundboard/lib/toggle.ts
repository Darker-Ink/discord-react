type Toggle = () => void;

/** The soundboard buttons on the screen. The one that came last is in the call that the user looks at. */
const toggles: Toggle[] = [];

/** Lets the keyboard open the soundboard of a button. Returns what stops that. */
export const registerToggle = (toggle: Toggle) => {
  toggles.push(toggle);

  return () => {
    toggles.splice(toggles.indexOf(toggle), 1);
  };
};

/** Opens or closes the soundboard, if the user can see a button for it. */
export const toggleSoundboard = () => toggles.at(-1)?.();
