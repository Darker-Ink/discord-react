import type { AppRoleConnection } from '@discord/core';
import { intl } from '@discord/i18n';
import { ApplicationRoleConnectionMetadataType as Type } from 'discord-api-types/v10';
import { formatConnectionDay } from '@/features/settings/pages/connected-apps/lib/formatConnectionDay';

export interface AppDetailData {
  key: string;
  name: string;

  /** Undefined for what's only true or not. */
  value?: string;
}

const DATES: ReadonlySet<number> = new Set([Type.DatetimeLessThanOrEqual, Type.DatetimeGreaterThanOrEqual]);

/** What an app knows about the user, by name. */
export const getAppDetails = ({ metadata, application_metadata: fields }: AppRoleConnection): AppDetailData[] => {
  const details = Object.entries(metadata).flatMap(([key, value]): AppDetailData[] => {
    const field = fields?.[key];

    if (!field) {
      return [];
    }

    const { name, type } = field;

    switch (type as Type) {
      case Type.BooleanEqual:
        return value === '1' ? [{ key, name }] : [];

      case Type.BooleanNotEqual:
        return value === '1' ? [] : [{ key, name }];

      default:
        return [
          {
            key,
            name,
            value: DATES.has(type) ? (formatConnectionDay(value) ?? '') : intl.data.formatNumber(Number(value)),
          },
        ];
    }
  });

  return details.toSorted((a, b) => (a.name < b.name ? -1 : Number(a.name > b.name)));
};
