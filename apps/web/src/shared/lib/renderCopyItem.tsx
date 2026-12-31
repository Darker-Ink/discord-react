import { MenuItem } from 'discord-mana';

/** A menu item that copies something, like an id or a link. */
export const renderCopyItem = (label: string, text: string) => (
  <MenuItem key={label} id={`copy-${label}`} label={label} action={() => void navigator.clipboard.writeText(text)} />
);
