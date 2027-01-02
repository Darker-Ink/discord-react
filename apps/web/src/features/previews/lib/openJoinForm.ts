import { getVerificationGate } from '@discord/core';
import type { APIGuildProfile } from 'discord-mana';
import { editPhone } from '@/features/account';
import { guildModals } from '@/features/guilds';
import type { VerificationForm } from '@/features/guilds/lib/verificationForm';
import { client } from '@/shared/lib/client';
import { getGuild } from '@/shared/lib/guildData';

const getMissingContact = (guildId: string) => {
  const { user } = client.stores.currentUser.getState();
  const guild = getGuild(guildId);
  const member = client.stores.members.getState().members[guildId]?.[user?.id ?? ''];
  const gate = guild && user && getVerificationGate(guild, member, user);

  if (gate?.needsPhone) {
    return 'phone';
  }

  return gate?.needsEmail ? 'email' : undefined;
};

/** Opens the rules or the questions that the server has for new members. */
export const openJoinForm = async (guildId: string) => {
  const { joining, stores } = client;

  await Promise.allSettled([joining.loadProfile(guildId), joining.loadVerificationForm(guildId)]);

  const profile = stores.guildProfiles.getState().profiles[guildId]?.value;
  const form = stores.memberVerification.getState().forms[guildId]?.value;
  const { user } = stores.currentUser.getState();

  if (profile && form) {
    void guildModals.application.open({
      guild: profile as APIGuildProfile,
      form: form as VerificationForm,
      missingContact: getMissingContact(guildId),
      onVerifyPhone: () => user && void editPhone(user),
    });
  }
};
