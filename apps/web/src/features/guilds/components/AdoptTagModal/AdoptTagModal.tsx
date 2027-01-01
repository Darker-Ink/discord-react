import { intl, t } from '@discord-react/intl';
import type { APIGuild } from 'discord-api-types/v10';
import {
  Button,
  CloseButton,
  GuildIcon,
  GuildTagChip,
  Heading,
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
  const { submit, isPending, error } = useSubmit(() => client.account.setServerTag(guild.id), onClose);

  const editProfile = () => {
    onClose();
    onEditProfile?.();
  };

  return (
    <ModalRoot
      transitionState={transitionState}
      aria-label={intl.string(t.GUILD_SETTINGS_TAGS_ADOPT_MODAL_HEADER)}
      size="dynamic"
    >
      <div className={styles.columns}>
        <div className={styles.details}>
          <div>
            <Heading variant="heading-lg/semibold">{intl.string(t.GUILD_SETTINGS_TAGS_ADOPT_MODAL_HEADER)}</Heading>
            <Text variant="body-md/normal">{intl.string(t.GUILD_SETTINGS_TAGS_ADOPT_MODAL_DESCRIPTION)}</Text>
          </div>

          <div className={styles.guild}>
            <GuildIcon guild={guild} iconSize={32} size="Small" />

            <Text className={styles.guildName} variant="body-md/semibold" color="text-strong" lineClamp={1}>
              {guild.name}
            </Text>

            <GuildTagChip
              className={styles.tag}
              guildId={guild.id}
              guildTag={tag.tag}
              guildBadge={tag.badge}
              badgeSize={16}
              textVariant="body-sm/semibold"
            />
          </div>

          {error && (
            <Text role="alert" variant="body-sm/normal" color="text-feedback-critical">
              {error}
            </Text>
          )}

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
          <TagPreview guildId={guild.id} tag={tag} />
        </div>
      </div>

      <div className={styles.close}>
        <CloseButton onClick={onClose} />
      </div>
    </ModalRoot>
  );
};
