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
    let isActive = true;

    void loadSampleGroups().then((loaded) => {
      if (isActive) {
        setGroups(loaded);
        openFromUrl(loaded);
      }
    });

    return () => {
      isActive = false;
    };
  }, []);

  return groups;
};
