import { openModal } from 'discord-mana';
import { sampleGuild, type ModalSamples } from '@/features/modal-gallery';
import { useGuild } from '@/shared/hooks/useEntities';
import { BoostGoal } from './components/BoostGoal';
import styles from './channelListSamples.module.css';

const Sample = () => {
  const guild = useGuild(sampleGuild.id);

  return guild && <BoostGoal guild={guild} height={69} />;
};

export const samples: ModalSamples = {
  title: 'Channel list',

  modals: {
    'Boost goal': () =>
      openModal(() => (
        <ul className={styles.list} role="group">
          <Sample />
        </ul>
      )),
  },
};
