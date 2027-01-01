import { ClientGuildFeature, GuildFeature, GuildVisibility, type Guild, type GuildChanges } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GuildNSFWLevel } from 'discord-api-types/v10';
import { readRules } from '@/features/guilds/components/RulesEditor';
import { createRulesField } from '@/features/guilds/lib/verificationForm';
import { UserError } from '@/features/modals';
import { saveGuild, untilGuildChanges } from '@/features/server-settings/lib/saveGuild';
import { client } from '@/shared/lib/client';
import { updateMetadata } from './discovery';
import {
  getAccessChanges,
  isDiscoverable,
  isReviewed,
  type AccessValues,
  type DiscoveryValues,
  type SavedAccess,
} from './accessValues';

/** What happens to the applications that still wait, when people don't have to apply anymore. */
export type WaitingAnswer = 'APPROVED' | 'REJECTED';

/** What's missing before it can be saved. */
export const getMissing = ({ joinType, hasRules, rules, questions }: AccessValues) => {
  if (joinType === 'apply') {
    return questions.every(({ field_type: type }) => type === 'TERMS') ? t.JOIN_RULES_NOTICE_NEED_MANUAL_FIELD : null;
  }

  return hasRules && readRules(rules).length === 0 ? t.MEMBER_VERIFICATION_RULES_REQUIRED_ERROR : null;
};

const isFormOn = ({ joinType, hasRules }: AccessValues) => joinType === 'apply' || hasRules;

const getFields = ({ joinType, rules, questions }: AccessValues) => {
  if (joinType === 'apply') {
    return questions;
  }

  const texts = readRules(rules);

  return texts.length > 0 ? [createRulesField(texts)] : [];
};

const saveForm = (guildId: string, values: AccessValues, answer?: WaitingAnswer) => {
  return client.community.updateVerificationForm(guildId, {
    form_fields: getFields(values),
    enabled: isFormOn(values),
    bulk_action: answer,
  });
};

const withoutFeatures = (guild: Guild, ...removed: string[]) => {
  return guild.features.filter((feature) => !removed.includes(feature));
};

/** Turning the form on or off, or making people apply, also changes the features of the server. */
const changesFeatures = ({ features }: Guild, values: AccessValues) => {
  return features.includes(GuildFeature.MemberVerificationGateEnabled) !== isFormOn(values);
};

const saveDiscovery = async (guild: Guild, { splash, description, language, ...metadata }: DiscoveryValues) => {
  await saveGuild(guild.id, {
    features: [
      ...withoutFeatures(guild, GuildFeature.Discoverable, ClientGuildFeature.ManualApproval),
      GuildFeature.Discoverable,
    ],
    discovery_splash: splash,
    description,
    preferred_locale: language as GuildChanges['preferred_locale'],
  });

  await updateMetadata(guild.id, {
    primary_category_id: metadata.categoryId,
    keywords: metadata.tags,
    emoji_discoverability_enabled: metadata.showsExpressionSource,
  });
};

/** Saves one after the other, so nothing of it is lost when one of them is refused. */
export const saveAccess = async (saved: SavedAccess, values: AccessValues, answer?: WaitingAnswer) => {
  const { guild } = saved;
  const changes = getAccessChanges(saved, values);
  const missing = getMissing(values);

  if (missing) {
    throw new UserError(intl.string(missing));
  }

  if (changes.isAgeRestricted) {
    await saveGuild(guild.id, {
      owner_configured_content_level: values.isAgeRestricted ? GuildNSFWLevel.AgeRestricted : GuildNSFWLevel.Default,
    });
  }

  if (isDiscoverable(guild) && values.joinType !== 'discoverable') {
    await saveGuild(guild.id, { features: withoutFeatures(guild, GuildFeature.Discoverable) });
  }

  if (changes.form) {
    const save = () => saveForm(guild.id, values, answer);
    const waits = changesFeatures(guild, values) || isReviewed(guild) !== (values.joinType === 'apply');

    await (waits ? untilGuildChanges(guild.id, save) : save());
  }

  if (values.joinType === 'discoverable' && (changes.joinType || changes.discovery)) {
    await saveDiscovery(guild, values.discovery);
  }

  if (changes.profile) {
    await client.guilds.updateProfile(guild.id, {
      visibility: values.hasProfileButton ? GuildVisibility.PublicWithRecruitment : GuildVisibility.Public,
    });
  }
};
