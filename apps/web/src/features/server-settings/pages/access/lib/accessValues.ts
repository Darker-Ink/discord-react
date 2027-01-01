import {
  ClientGuildFeature,
  GuildFeature,
  GuildVisibility,
  isEqual,
  type DiscoveryMetadata,
  type Guild,
  type GuildProfile,
  type VerificationForm,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GuildNSFWLevel } from 'discord-api-types/v10';
import { readRules, toRules, type Rule } from '@/features/guilds/components/RulesEditor';
import type { TermsField, VerificationField } from '@/features/guilds/lib/verificationForm';
import { createDraft } from '@/features/server-settings/lib/draft';

export type JoinType = 'invite' | 'apply' | 'discoverable';

/** How the server shows in Server Discovery. */
export interface DiscoveryValues {
  /** A new one is a data URI, the others are hashes. */
  splash: string | null;

  description: string | null;
  language: string;

  /** 0 without one. */
  categoryId: number;

  tags: string[];

  /** Its emojis and stickers say where they're from, with a way to join. */
  showsExpressionSource: boolean;
}

export interface AccessValues {
  joinType: JoinType;
  isAgeRestricted: boolean;

  /** New members agree to the rules before they can talk. */
  hasRules: boolean;

  rules: Rule[];

  /** What people answer when they apply. The rules can be one of them. */
  questions: VerificationField[];

  /** People can apply from the server's profile. */
  hasProfileButton: boolean;

  discovery: DiscoveryValues;
}

/** What it's made of. All but the server itself is loaded. */
export interface SavedAccess {
  guild: Guild;
  form: VerificationForm | undefined;
  profile: GuildProfile | undefined;
  metadata: DiscoveryMetadata | undefined;
}

export const accessDraft = createDraft<AccessValues>();

const hasFeature = ({ features }: Guild, feature: string) => (features as string[]).includes(feature);

const hasForm = (guild: Guild) => hasFeature(guild, GuildFeature.MemberVerificationGateEnabled);

export const isReviewed = (guild: Guild) => hasFeature(guild, ClientGuildFeature.ManualApproval);

export const isDiscoverable = (guild: Guild) => hasFeature(guild, GuildFeature.Discoverable);

const getJoinType = (guild: Guild): JoinType => {
  if (isDiscoverable(guild)) {
    return 'discoverable';
  }

  return hasForm(guild) && isReviewed(guild) ? 'apply' : 'invite';
};

const getFields = (form: VerificationForm | undefined) => (form?.form_fields ?? []) as VerificationField[];

const isTerms = (field: VerificationField): field is TermsField => field.field_type === 'TERMS';

export const createQuestion = (label: string): VerificationField => ({
  field_type: 'TEXT_INPUT',
  label,
  required: true,
});

/** People can't apply without a question to answer. */
const withQuestion = (fields: VerificationField[]) => {
  return fields.every(isTerms)
    ? [...fields, createQuestion(intl.string(t.JOIN_RULES_APPLICATION_EXAMPLE_WHY_JOIN))]
    : fields;
};

const isAgeRestricted = (guild: Guild) => guild.owner_configured_content_level === GuildNSFWLevel.AgeRestricted;

const hasProfileButton = (profile: GuildProfile | undefined) => {
  return profile?.visibility === GuildVisibility.PublicWithRecruitment;
};

const toDiscoveryValues = ({ guild, metadata }: Pick<SavedAccess, 'guild' | 'metadata'>): DiscoveryValues => ({
  splash: guild.discovery_splash ?? null,
  description: guild.description ?? null,
  language: guild.preferred_locale,
  categoryId: metadata?.primary_category_id ?? 0,
  tags: metadata?.keywords ?? [],
  showsExpressionSource: metadata?.emoji_discoverability_enabled ?? true,
});

export const toAccessValues = ({ guild, form, profile, metadata }: SavedAccess): AccessValues => ({
  joinType: getJoinType(guild),
  isAgeRestricted: isAgeRestricted(guild),
  hasRules: hasForm(guild),
  rules: toRules(getFields(form).find(isTerms)?.values),
  questions: withQuestion(getFields(form)),
  hasProfileButton: hasProfileButton(profile),
  discovery: toDiscoveryValues({ guild, metadata }),
});

const isFormChanged = ({ guild, form }: SavedAccess, values: AccessValues) => {
  const fields = getFields(form);

  if (values.joinType === 'apply') {
    return !hasForm(guild) || !isReviewed(guild) || !isEqual(fields, values.questions);
  }

  return (
    isReviewed(guild) ||
    hasForm(guild) !== values.hasRules ||
    fields.length > 1 ||
    !isEqual(fields.find(isTerms)?.values ?? [], readRules(values.rules))
  );
};

/** Each of them is saved with a request of its own. */
export const getAccessChanges = (saved: SavedAccess, values: AccessValues) => ({
  joinType: values.joinType !== getJoinType(saved.guild),
  form: saved.form !== undefined && isFormChanged(saved, values),
  isAgeRestricted: values.isAgeRestricted !== isAgeRestricted(saved.guild),
  discovery: values.joinType === 'discoverable' && !isEqual(values.discovery, toDiscoveryValues(saved)),
  profile: values.joinType === 'apply' && values.hasProfileButton !== hasProfileButton(saved.profile),
});
