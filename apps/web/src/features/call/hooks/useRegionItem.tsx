import { isPrivateChannel, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem, MenuRadioItem } from 'discord-mana';
import { useEffect, useState } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

type Region = Pick<Awaited<ReturnType<typeof client.voice.getRegions>>[number], 'id' | 'name'>;

/** Where the voice servers of a DM's call are, for a menu. Menus read their children, so it can't be a component. */
export const useRegionItem = (channel: Channel) => {
  const { id } = channel;
  const isPrivate = isPrivateChannel(channel);
  const [regions, setRegions] = useState<Region[]>([]);
  const call = useClientStore('calls', ({ calls }) => calls[id]);

  useEffect(() => {
    if (isPrivate) {
      // Without them there's nothing to choose from.
      client.voice.getRegions(null).then(setRegions, () => undefined);
    }
  }, [isPrivate]);

  const getCurrent = (): Region => {
    if (!call?.isRegionChosen || !call.region) {
      return { id: 'automatic', name: intl.string(t.AUTOMATIC_REGION) };
    }

    const { region } = call;

    return regions.find((other) => other.id === region) ?? { id: region, name: region };
  };

  const current = getCurrent();

  return (
    <MenuItem id="region-select" label={intl.string(t.REGION)} subtext={current.name}>
      {regions.length > 0
        ? regions.map((region) => (
            <MenuRadioItem
              key={region.id}
              id={`region-${region.id}`}
              group="region-select"
              label={region.name}
              checked={region.id === current.id}
              // It stays where it was then.
              action={() => void client.calls.setRegion(id, region.id).catch(() => undefined)}
            />
          ))
        : undefined}
    </MenuItem>
  );
};
