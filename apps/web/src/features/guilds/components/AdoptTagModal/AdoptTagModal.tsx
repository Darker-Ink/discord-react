import { intl, t } from '@discord/i18n';
import type { APIGuild } from 'discord-api-types/v10';
import {
  Button,
  ClanGuildIcon,
  GuildTagChip,
  Heading,
  LegacyModalCloseButton,
  ModalRoot,
  Text,
  Tooltip,
  type ModalRenderProps,
} from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import styles from './AdoptTagModal.module.css';
import { TagPreview } from './TagPreview';

export interface ServerTag {
  tag: string;

  /** The badge's hash. */
  badge: string | null;
}

interface AdoptTagModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name' | 'icon'>;
  tag: ServerTag;
  isAdopted?: boolean;
  onEditProfile?: () => void;
}

export const AdoptTagModal = ({
  guild,
  tag,
  isAdopted = false,
  onEditProfile,
  transitionState,
  onClose,
}: AdoptTagModalProps) => {
  const { submit, isPending } = useSubmit(() => client.account.setServerTag(guild.id), onClose, onClose);

  const editProfile = () => {
    onClose();
    onEditProfile?.();
  };

  return (
    <ModalRoot transitionState={transitionState} size="dynamic">
      <div className={styles.columns}>
        <div className={styles.details}>
          <div>
            <Heading variant="heading-lg/semibold">{intl.string(t.GUILD_SETTINGS_TAGS_ADOPT_MODAL_HEADER)}</Heading>
            <Text variant="body-md/normal">{intl.string(t.GUILD_SETTINGS_TAGS_ADOPT_MODAL_DESCRIPTION)}</Text>
          </div>

          <div className={styles.guild}>
            <ClanGuildIcon guildId={guild.id} guildName={guild.name} guildIcon={guild.icon} iconSize={32} />

            <Text className={styles.guildName} variant="body-md/semibold" color="text-strong" lineClamp={1}>
              {guild.name}
            </Text>

            <GuildTagChip
              className={styles.tag}
              badgeClassName={styles.badge}
              guildId={guild.id}
              guildTag={tag.tag}
              guildBadge={tag.badge ?? ''}
              badgeSize={16}
              textColor="interactive-text-default"
              textVariant="body-sm/semibold"
            />
          </div>

          <div className={styles.buttons}>
            <Tooltip
              text={isAdopted ? intl.string(t.GUILD_SETTINGS_TAGS_ADOPT_ALREADY_ADOPTED) : null}
              asContainer
              tag="div"
            >
              <Button
                variant="primary"
                fullWidth
                text={intl.string(t.GUILD_TAG_AVAILABLE_COACHMARK_ADOPT_TAG)}
                disabled={isAdopted}
                loading={isPending}
                onClick={() => void submit()}
              />
            </Tooltip>

            <Button variant="secondary" fullWidth text={intl.string(t.EDIT_PROFILE)} onClick={editProfile} />
          </div>
        </div>

        <div className={styles.preview}>
          <TagPreview guildId={guild.id} tag={{ guildTag: tag.tag, guildBadge: tag.badge }} />
        </div>
      </div>

      <LegacyModalCloseButton className={styles.close} onClick={onClose} />
    </ModalRoot>
  );
};
