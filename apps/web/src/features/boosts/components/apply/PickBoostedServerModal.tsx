import type { ModalRenderProps } from 'discord-mana';
import { boostServer } from '@/features/boosts/lib/boostServer';
import { SelectGuildStep } from './SelectGuildStep';

/** Picks a server, and then uses free boosts for it. */
export const PickBoostedServerModal = ({ transitionState, onClose }: ModalRenderProps) => (
  <SelectGuildStep
    transitionState={transitionState}
    onClose={() => void onClose()}
    onSelect={(guild) => {
      void onClose();
      void boostServer(guild.id);
    }}
  />
);
