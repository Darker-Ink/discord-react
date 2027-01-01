import { toAccelerator } from './accelerators';

interface Group {
  shortcuts: { id: string; keys: string[] }[];
  isAlways: boolean;
  onChange: (id: string, isPressed: boolean) => void;
}

const groups = new Map<string, Group>();

let isListening = false;

const listen = () => {
  isListening = true;

  window.desktop?.shortcuts.onChange((fullId, isPressed) => {
    const [name = '', id = ''] = fullId.split('/');

    groups.get(name)?.onChange(id, isPressed);
  });
};

/** The system listens for these while another app is in front. They replace the ones with the same name. */
export const setGlobalShortcuts = (name: string, group: Group) => {
  groups.set(name, group);

  if (!isListening) {
    listen();
  }

  const shortcuts = [...groups].flatMap(([groupName, { shortcuts: list, isAlways }]) =>
    list.map(({ id, keys }) => ({ id: `${groupName}/${id}`, keys, accelerator: toAccelerator(keys), isAlways })),
  );

  window.desktop?.shortcuts.set(shortcuts);
};
