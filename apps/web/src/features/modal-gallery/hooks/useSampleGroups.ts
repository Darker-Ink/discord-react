import { useEffect, useState } from 'react';
import { loadSampleGroups, type SampleGroup } from '@/features/modal-gallery/lib/samples';

/** `?open=guilds/Leave server` */
const openFromUrl = (groups: SampleGroup[]) => {
  const [id, name] = new URLSearchParams(window.location.search).get('open')?.split('/') ?? [];
  const group = groups.find((other) => other.id === id);

  void group?.modals[name]?.();
};

export const useSampleGroups = () => {
  const [groups, setGroups] = useState<SampleGroup[]>([]);

  useEffect(() => {
    void loadSampleGroups().then((loaded) => {
      setGroups(loaded);
      openFromUrl(loaded);
    });
  }, []);

  return groups;
};
