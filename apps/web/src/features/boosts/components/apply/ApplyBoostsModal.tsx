import type { BoostSlot, Guild } from '@discord/core';
import { isBoostAvailable } from '@discord/core';
import type { ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { useSubmit } from '@/features/modals';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { BoostActivatedStep } from './BoostActivatedStep';
import { ConfirmBoostStep } from './ConfirmBoostStep';
import { ConfirmTransferStep } from './ConfirmTransferStep';
import { QuantityStep } from './QuantityStep';
import { SelectGuildStep } from './SelectGuildStep';

interface ApplyBoostsModalProps extends ModalRenderProps {
  /** The boosts to use. They may be in other servers. Without them, the user says how many of the free ones. */
  slots?: BoostSlot[];

  /** Where they go. The user picks one without it. */
  guild?: Guild;

  isForPowerup?: boolean;

  /** When it's closed after the boosts are there. */
  onDone?: () => void;
}

type Step = 'quantity' | 'guild' | 'confirm' | 'done';

/** Uses the user's boosts for a server, or moves them to it. */
export const ApplyBoostsModal = ({
  slots: givenSlots,
  guild: givenGuild,
  isForPowerup,
  onDone,
  onClose,
  transitionState,
}: ApplyBoostsModalProps) => {
  const free = useClientStore('boosts', ({ slots }) => (slots.value ?? []).filter((slot) => isBoostAvailable(slot)));

  const [slots, setSlots] = useState(givenSlots ?? free.slice(0, 1));
  const [guild, setGuild] = useState(givenGuild);

  const getFirstStep = (): Step => {
    if (!givenSlots) {
      return 'quantity';
    }

    return givenGuild ? 'confirm' : 'guild';
  };

  const [step, setStep] = useState(getFirstStep);

  const used = slots.flatMap(({ premium_guild_subscription: boost }) => boost ?? []);
  const isTransfer = used.length > 0;

  const { submit, isPending, error } = useSubmit(
    async () => {
      if (!guild) {
        return;
      }

      await Promise.all(used.map((boost) => client.boosts.remove(boost.guild_id, boost.id)));

      await client.boosts.apply(
        guild.id,
        slots.map(({ id }) => id),
        { isForPowerup },
      );
    },
    () => setStep('done'),
  );

  const close = () => {
    void onClose();

    if (step === 'done') {
      onDone?.();
    }
  };

  const modalProps = { transitionState, onClose: close };

  if (step === 'quantity') {
    return (
      <QuantityStep
        {...modalProps}
        value={slots.length}
        max={free.length}
        onChange={(count) => setSlots(free.slice(0, count))}
        onNext={() => setStep(guild ? 'confirm' : 'guild')}
      />
    );
  }

  if (step === 'guild' || !guild) {
    return (
      <SelectGuildStep
        {...modalProps}
        isTransfer={isTransfer}
        hiddenIds={used.map(({ guild_id: guildId }) => guildId)}
        onSelect={(selected) => {
          setGuild(selected);
          setStep('confirm');
        }}
      />
    );
  }

  if (step === 'done') {
    return <BoostActivatedStep {...modalProps} guild={guild} count={slots.length} isTransfer={isTransfer} />;
  }

  const confirmProps = {
    ...modalProps,
    guild,
    count: slots.length,
    isPending,
    error,
    onConfirm: () => void submit(),
  };

  return isTransfer ? (
    <ConfirmTransferStep {...confirmProps} fromIds={used.map(({ guild_id: guildId }) => guildId)} />
  ) : (
    <ConfirmBoostStep {...confirmProps} />
  );
};
