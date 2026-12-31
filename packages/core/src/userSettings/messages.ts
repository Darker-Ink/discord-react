import { FrecencyUserSettings } from 'discord-protos/dist/discord_protos/discord_users/v1/FrecencyUserSettings';
import { PreloadedUserSettings } from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';
import { fromBase64, toBase64 } from '@core/lib';

/** The settings Discord syncs between a user's devices. */
export type UserSettings = PreloadedUserSettings;

/** Favorites, and what the user picks often. */
export type FrecencySettings = FrecencyUserSettings;

/** The two messages that are synced. They're loaded and saved separately. */
export interface SettingsKinds {
  settings: UserSettings;
  frecency: FrecencySettings;
}

export type SettingsKind = keyof SettingsKinds;

/** The parts of a message. Discord always saves a whole one. */
export type SectionName<Kind extends SettingsKind> = Exclude<keyof SettingsKinds[Kind], 'versions'> & string;

export type Section<Kind extends SettingsKind, Name extends SectionName<Kind>> = NonNullable<SettingsKinds[Kind][Name]>;

interface ReadOptions {
  readerFactory: (bytes: Uint8Array) => never;
}

/** The parts of a generated message class that are used, for code that works with any of them. */
export interface MessageClass<Message extends object = object> {
  create: () => Message;
  fromBinary: (bytes: Uint8Array, options?: ReadOptions) => Message;
  toBinary: (message: Message) => Uint8Array;
  fields: readonly { no: number; localName: string; T?: unknown }[];
}

const CLASSES: { [Kind in SettingsKind]: MessageClass<SettingsKinds[Kind]> } = {
  settings: PreloadedUserSettings,
  frecency: FrecencyUserSettings,
};

export const getSettingsClass = <Kind extends SettingsKind>(kind: Kind): MessageClass<SettingsKinds[Kind]> => {
  return CLASSES[kind];
};

const LENIENT_DECODER = new TextDecoder('utf-8');

/**
 * Discord may have cut a text in the middle of a character. The library's reader throws for those, and one status like
 * that would make the whole client fail. It isn't exported, so this gets one from the library and changes its decoder.
 */
const readerFactory = (bytes: Uint8Array) => {
  const returnReader = { internalBinaryRead: (reader: object) => reader };
  const reader = PreloadedUserSettings.fromBinary.call(returnReader as never, bytes);

  return Object.assign(reader, { textDecoder: LENIENT_DECODER }) as never;
};

export const readMessage = <Message extends object>(message: MessageClass<Message>, bytes: Uint8Array) => {
  return message.fromBinary(bytes, { readerFactory });
};

export const decodeSettings = <Kind extends SettingsKind>(kind: Kind, base64: string) => {
  return readMessage(getSettingsClass(kind), fromBase64(base64));
};

export const encodeSettings = <Kind extends SettingsKind>(kind: Kind, settings: SettingsKinds[Kind]) => {
  return toBase64(getSettingsClass(kind).toBinary(settings));
};
