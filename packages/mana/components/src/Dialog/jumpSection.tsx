import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { AccessibilityPreferencesContext } from '../AccessibilityPreferences/AccessibilityPreferencesContext';
import { useRenderWindow } from '../Popout/windowDispatch';

// F6 cycles focus between elements marked with this attribute; each section names its group.
export const JUMP_SECTION_ATTRIBUTE = 'data-jump-section';

export const JumpSectionContext = createContext<string>('global');

JumpSectionContext.displayName = 'JumpSectionContext';

export type JumpSectionProps = { [JUMP_SECTION_ATTRIBUTE]: string };

export const useJumpSectionProps = (): JumpSectionProps => {
  const section = useContext(JumpSectionContext);
  return useMemo(() => ({ [JUMP_SECTION_ATTRIBUTE]: section }), [section]);
};

const findJumpTarget = ({ target, shiftKey, view }: KeyboardEvent) => {
  const current = (target as Element).closest?.(`[${JUMP_SECTION_ATTRIBUTE}]`);
  const name = current?.getAttribute(JUMP_SECTION_ATTRIBUTE) ?? 'global';
  const sections = Array.from(
    (view ?? window).document.querySelectorAll<HTMLElement>(`[${JUMP_SECTION_ATTRIBUTE}="${name}"]`),
  );
  const index = sections.findIndex((section) => section === current);
  if (index === -1) return sections[0];
  return sections.at((index + (shiftKey ? -1 : 1)) % sections.length);
};

/** F6 goes to the next section and Shift+F6 to the one before it, while the app is used with the keyboard. */
export const useJumpSectionKeys = () => {
  const view = useRenderWindow();
  const { keyboardModeEnabled } = useContext(AccessibilityPreferencesContext);

  useEffect(() => {
    if (!keyboardModeEnabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'F6') findJumpTarget(event)?.focus();
    };
    view.addEventListener('keydown', onKeyDown);
    return () => view.removeEventListener('keydown', onKeyDown);
  }, [view, keyboardModeEnabled]);
};

export const JumpSection = ({ children }: { children: (props: JumpSectionProps) => ReactNode }) =>
  children(useJumpSectionProps());

JumpSection.displayName = 'JumpSection';
