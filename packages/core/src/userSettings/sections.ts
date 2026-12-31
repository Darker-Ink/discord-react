import { getSettingsClass, readMessage, type MessageClass, type SettingsKind, type SettingsKinds } from './messages';

/** Where fields are that this client's messages don't know yet. They have to survive a save. */
const UNKNOWN_FIELDS = Symbol.for('protobuf-ts/unknown');

type Sections = Record<string, object | undefined> & { [UNKNOWN_FIELDS]?: { no: number }[] };

const getSectionClass = (kind: SettingsKind, name: string): MessageClass | null => {
  const field = getSettingsClass(kind).fields.find(({ localName }) => localName === name);

  return field?.T ? (field.T as () => MessageClass)() : null;
};

const hasSameBytes = (message: MessageClass, a: object, b: object) => {
  const first = message.toBinary(a);
  const second = message.toBinary(b);

  return first.length === second.length && first.every((byte, index) => byte === second[index]);
};

/** Keeps the objects of sections that are the same as before, so nothing renders again for them. */
const keepUnchanged = (kind: SettingsKind, previous: Sections, next: Sections) => {
  for (const [name, section] of Object.entries(next)) {
    const old = previous[name];
    const message = getSectionClass(kind, name);

    if (old && section && old !== section && message && hasSameBytes(message, old, section)) {
      next[name] = old;
    }
  }

  return next;
};

const mergeUnknownFields = ({ [UNKNOWN_FIELDS]: old = [] }: Sections, { [UNKNOWN_FIELDS]: update = [] }: Sections) => {
  const updated = new Set(update.map(({ no }) => no));

  return [...old.filter(({ no }) => !updated.has(no)), ...update];
};

/** A section in an update replaces the whole old one, the others stay. */
export const mergeSettings = <Kind extends SettingsKind>(
  kind: Kind,
  current: SettingsKinds[Kind],
  update: SettingsKinds[Kind],
): SettingsKinds[Kind] => {
  const [old, changes] = [current, update] as unknown as [Sections, Sections];
  const changed = Object.entries(changes).filter(([, section]) => section !== undefined);

  const merged: Sections = {
    ...old,
    ...Object.fromEntries(changed),
    [UNKNOWN_FIELDS]: mergeUnknownFields(old, changes),
  };

  return keepUnchanged(kind, old, merged) as unknown as SettingsKinds[Kind];
};

/** Another complete message in place of the old one. */
export const replaceSettings = <Kind extends SettingsKind>(
  kind: Kind,
  current: SettingsKinds[Kind] | null,
  next: SettingsKinds[Kind],
): SettingsKinds[Kind] => {
  return current
    ? (keepUnchanged(kind, current as unknown as Sections, { ...next } as unknown as Sections) as never)
    : next;
};

/** Changes a copy of a section. Returns the same settings when `change` returns false or changes nothing. */
export const editSection = <Kind extends SettingsKind>(
  kind: Kind,
  settings: SettingsKinds[Kind],
  name: string,
  change: (section: never) => void | false,
): SettingsKinds[Kind] => {
  const message = getSectionClass(kind, name);

  if (!message) {
    throw new Error(`There's no section called ${name}`);
  }

  const old = (settings as unknown as Sections)[name];
  const copy = readMessage(message, old ? message.toBinary(old) : new Uint8Array());

  if (change(copy as never) === false || (old && hasSameBytes(message, old, copy))) {
    return settings;
  }

  return { ...settings, [name]: copy };
};

/** A message with only the sections that are different, or null when they're all the same. */
export const getChangedSections = <Kind extends SettingsKind>(
  kind: Kind,
  saved: SettingsKinds[Kind],
  current: SettingsKinds[Kind],
): SettingsKinds[Kind] | null => {
  const old = saved as unknown as Sections;
  const compared = keepUnchanged(kind, old, { ...current } as unknown as Sections);
  const changed = Object.entries(compared).filter(([name, section]) => section !== old[name]);

  return changed.length > 0 ? { ...getSettingsClass(kind).create(), ...Object.fromEntries(changed) } : null;
};
