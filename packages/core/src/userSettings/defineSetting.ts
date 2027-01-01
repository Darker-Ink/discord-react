import { SaveDelay } from '@core/constants';
import type { Section, SectionName, UserSettings } from './messages';

type Name = SectionName<'settings'>;

/** One setting of the account, in the form the client uses. */
export interface SettingDefinition<Value> {
  section: Name;

  /** The default when it was never set. */
  get: (settings: UserSettings | null) => Value;

  set: (section: never, value: Value) => void;

  /** How long a change can wait. One of `SaveDelay`. */
  delay: number;
}

type Fields<Of extends Name> = Section<'settings', Of>;

/** Fields that are wrapped in an object, so it's known whether they were set. */
type WrappedFields<Of extends Name> = {
  [Field in keyof Fields<Of>]-?: NonNullable<Fields<Of>[Field]> extends { value: unknown } ? Field : never;
}[keyof Fields<Of>];

type Unwrapped<Of extends Name, Field extends keyof Fields<Of>> =
  NonNullable<Fields<Of>[Field]> extends { value: infer Value } ? Value : never;

type IdFields<Of extends Name> = {
  [Field in keyof Fields<Of>]-?: Fields<Of>[Field] extends bigint[] ? Field : never;
}[keyof Fields<Of>];

const setField = <Value>(field: PropertyKey, toField: (value: Value) => unknown) => {
  return (section: Record<PropertyKey, unknown>, value: Value) => {
    section[field] = toField(value);
  };
};

const getField = (settings: UserSettings | null, section: Name, field: PropertyKey) => {
  return (settings?.[section] as Record<PropertyKey, unknown> | undefined)?.[field];
};

const defineWrapped = <Value>(
  section: Name,
  field: PropertyKey,
  fallback: Value,
  delay: number = SaveDelay.Rare,
): SettingDefinition<Value> => ({
  section,
  delay,
  get: (settings) => (getField(settings, section, field) as { value: Value } | undefined)?.value ?? fallback,
  set: setField(field, (value) => ({ value })),
});

export const wrapped = <Of extends Name, Field extends WrappedFields<Of>, Value extends Unwrapped<Of, Field>>(
  section: Of,
  field: Field,
  fallback: Value,
  delay?: number,
) => defineWrapped(section, field, fallback, delay);

/** Most settings are one of these. */
export const toggle = <Of extends Name, Field extends WrappedFields<Of>>(
  section: Of,
  field: Unwrapped<Of, Field> extends boolean ? Field : never,
  fallback: boolean,
) => defineWrapped(section, field, fallback);

/** For when it matters whether the user picked something. */
export const optionalToggle = <Of extends Name, Field extends WrappedFields<Of>>(
  section: Of,
  field: Unwrapped<Of, Field> extends boolean ? Field : never,
) => defineWrapped<boolean | undefined>(section, field, undefined);

/** A setting that Discord moved. The old one counts until the new one is set. */
export const renamed = <Value>(
  current: SettingDefinition<Value>,
  old: SettingDefinition<Value>,
  isSet: (settings: UserSettings | null) => boolean,
): SettingDefinition<Value> => ({
  ...current,
  get: (settings) => (isSet(settings) ? current : old).get(settings),
});

/** `unset` is what Discord has for an enum that was never set. */
export const plain = <Of extends Name, Field extends keyof Fields<Of>>(
  section: Of,
  field: Field,
  fallback: NonNullable<Fields<Of>[Field]>,
  { unset, delay = SaveDelay.Rare }: { unset?: Fields<Of>[Field]; delay?: number } = {},
): SettingDefinition<NonNullable<Fields<Of>[Field]>> => ({
  section,
  delay,

  get: (settings) => {
    const value = getField(settings, section, field) as Fields<Of>[Field];

    return value === undefined || value === null || value === unset ? fallback : value;
  },

  set: setField(field, (value) => value),
});

const NO_IDS: string[] = [];

/** The same list gives the same object, for React. */
const idLists = new WeakMap<bigint[], string[]>();

const toIds = (values: bigint[]) => {
  const ids = idLists.get(values) ?? values.map(String);

  idLists.set(values, ids);

  return ids;
};

export const idList = <Of extends Name>(section: Of, field: IdFields<Of>): SettingDefinition<string[]> => ({
  section,
  delay: SaveDelay.Rare,

  get: (settings) => {
    const values = getField(settings, section, field) as bigint[] | undefined;

    return values?.length ? toIds(values) : NO_IDS;
  },

  set: setField(field, (ids) => ids.map(BigInt)),
});
