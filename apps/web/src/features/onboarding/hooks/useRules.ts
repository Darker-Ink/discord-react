import { ClientGuildFeature, GuildFeature, hasGuildFeature, type Guild } from '@discord/core';
import { useEffect } from 'react';
import type { TermsField } from '@/features/guilds/lib/verificationForm';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** The rules that new members agree to after the questions. Servers that approve people themselves ask elsewhere. */
export const useRules = (guild: Guild) => {
  const hasRules =
    hasGuildFeature(guild, GuildFeature.MemberVerificationGateEnabled) &&
    !hasGuildFeature(guild, ClientGuildFeature.ManualApproval);

  const form = useClientStore('memberVerification', (state) => state.forms[guild.id]?.value);

  useEffect(() => {
    if (hasRules) {
      void client.joining.loadVerificationForm(guild.id).catch(() => undefined);
    }
  }, [guild.id, hasRules]);

  const field = form?.form_fields.find((candidate): candidate is TermsField => candidate.field_type === 'TERMS');

  return hasRules && form && field ? { form, field } : null;
};
