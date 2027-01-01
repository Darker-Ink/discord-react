import { intl, t } from '@discord/i18n';
import { Select } from 'discord-mana';
import { useOverview } from '@/features/channel-settings/pages/overview/hooks/useOverview';
import { useRegions } from '@/features/channel-settings/pages/overview/hooks/useRegions';

const AUTOMATIC = 'auto';

/** Where the server for a voice channel is. */
export const RegionField = () => {
  const { guild, values, canManage, change } = useOverview();
  const regions = useRegions(guild.id).filter(({ deprecated }) => !deprecated);

  return (
    <Select
      selectionMode="single"
      label={intl.string(t.FORM_LABEL_REGION_OVERRIDE)}
      description={intl.string(t.FORM_HELP_REGION_OVERRIDE)}
      options={[
        { id: AUTOMATIC, label: intl.string(t.AUTOMATIC_REGION), value: AUTOMATIC },
        ...regions.map(({ id, name }) => ({ id, label: name, value: id })),
      ]}
      value={values.region ?? AUTOMATIC}
      onSelectionChange={(region) => change({ region: region === AUTOMATIC ? null : region })}
      disabled={!canManage}
    />
  );
};
