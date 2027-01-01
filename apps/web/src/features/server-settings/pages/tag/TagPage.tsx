import { ClientGuildFeature, GuildVisibility, type GuildProfile } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Heading, LockIcon, Spinner, Switch, Text } from 'discord-mana';
import { useId, useMemo } from 'react';
import { TagPreview } from '@/features/guilds/components/AdoptTagModal/TagPreview';
import { useGuildProfile } from '@/features/server-settings/hooks/useGuildProfile';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { goToPage } from '@/features/server-settings/lib/goToPage';
import { NoteBlock } from '@/shared/components/NoteBlock';
import { AdoptTag } from './components/AdoptTag';
import { BadgeField } from './components/BadgeField';
import { ColorsField } from './components/ColorsField';
import { TagNameField } from './components/TagNameField';
import { SAMPLE_TAG, tagDraft, toBadgeValue, toTagValues } from './lib/tagValues';
import styles from './TagPage.module.css';

const isPrivate = ({ visibility }: GuildProfile) => {
  return visibility !== GuildVisibility.Public && visibility !== GuildVisibility.PublicWithRecruitment;
};

const TagEditor = ({ profile }: { profile: GuildProfile }) => {
  const switchId = useId();
  const { features } = useOpenGuild();
  const saved = useMemo(() => toTagValues(profile), [profile]);
  const values = tagDraft.useValues(saved);
  const isUnlocked = (features as string[]).includes(ClientGuildFeature.ServerTag);
  const isOff = !isUnlocked || values.tag === null;

  return (
    <>
      <Heading className={styles.title} variant="heading-lg/semibold">
        {intl.string(t.GUILD_SETTINGS_TAGS_TITLE)}
      </Heading>

      <div className={styles.columns}>
        <div className={styles.editor}>
          <div className={styles.intro}>
            <Text variant="body-sm/medium" color="text-subtle">
              {intl.format(t.GUILD_SETTINGS_TAGS_DESCRIPTION, {
                onClickServerProfile: () => goToPage('profile'),
                onClickApplyToJoin: () => goToPage('access'),
              })}
            </Text>

            {isPrivate(profile) && (
              <div className={styles.private}>
                <NoteBlock textVariant="body-xs/medium">
                  {intl.format(t.GUILD_SETTINGS_TAGS_PRIVATE_PROFILE_WARNING, {
                    onClickEditSetting: () => goToPage('profile'),
                  })}
                </NoteBlock>
              </div>
            )}
          </div>

          {isUnlocked ? (
            <div className={styles.enable}>
              <label htmlFor={switchId}>
                <Text variant="body-md/semibold" color="text-strong">
                  {intl.string(t.GUILD_SETTINGS_TAGS_ENABLE_LABEL)}
                </Text>
              </label>

              <Switch
                id={switchId}
                checked={!isOff}
                onChange={(isOn) => tagDraft.change({ tag: isOn ? (saved.tag ?? '') : null })}
              />
            </div>
          ) : (
            <div className={styles.locked}>
              <LockIcon size="sm" color="currentColor" />

              <Text variant="body-md/medium" color="text-muted">
                {intl.string(t.PREMIUM_GUILD_UNLOCK_WTH_BOOSTING_CTA)}
              </Text>
            </div>
          )}

          <div className={clsx(styles.fields, isOff && styles.off)} inert={isOff}>
            <TagNameField
              key={String(isOff)}
              values={values}
              isChanged={(values.tag ?? '') !== saved.tag}
              isDisabled={isOff}
            />

            <BadgeField selected={values.badge} features={features} />
            <ColorsField values={values} />
          </div>
        </div>

        <div className={styles.sidebar}>
          <div className={styles.preview}>
            <TagPreview
              guildId={profile.id}
              tag={{
                guildTag: values.tag || SAMPLE_TAG,
                guildBadge: toBadgeValue(values),
                badgeSize: 12,
                badgeClassName: styles.badge,
              }}
            />
          </div>

          {!isOff && saved.tag !== null && <AdoptTag profile={profile} />}
        </div>
      </div>
    </>
  );
};

/** What members of the server can show next to their name. */
export const TagPage = () => {
  const { id } = useOpenGuild();
  const profile = useGuildProfile(id)?.value;

  return profile ? (
    <TagEditor profile={profile} />
  ) : (
    <div className={styles.loading}>
      <Spinner />
    </div>
  );
};
