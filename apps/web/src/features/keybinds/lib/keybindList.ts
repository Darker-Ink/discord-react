import { keybinds, type Keybind } from '@discord/settings';
import { UNASSIGNED } from './actions';

const update = (change: (list: Keybind[]) => Keybind[]) => keybinds.set('list', change(keybinds.get('list')));

export const addKeybind = () =>
  update((list) => {
    const highestId = Math.max(0, ...list.map(({ id }) => Number(id)));

    return [...list, { id: String(highestId + 1), action: UNASSIGNED, shortcut: [], isEnabled: true }];
  });

export const changeKeybind = (id: string, changes: Partial<Omit<Keybind, 'id'>>) =>
  update((list) => list.map((keybind) => (keybind.id === id ? { ...keybind, ...changes } : keybind)));

export const removeKeybind = (id: string) => update((list) => list.filter((keybind) => keybind.id !== id));
