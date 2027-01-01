import type { Guild } from '@core/types';

/** `feature` is from `GuildFeature` or `ClientGuildFeature`. */
export const hasGuildFeature = ({ features }: Pick<Guild, 'features'>, feature: string) => {
  return (features as string[]).includes(feature);
};
