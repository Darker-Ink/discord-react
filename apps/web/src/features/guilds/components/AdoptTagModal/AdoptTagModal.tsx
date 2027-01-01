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
import type { Person } from '@/shared/lib/names';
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

  /** The current user, for the preview. */
  user: Person;

  isAdopted?: boolean;
  onEditProfile?: () => void;
}

export const AdoptTagModal = ({
  guild,
  tag,
  user,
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
    <ModalRoot transitionState={transitionState} aria-label="Adopt this server's tag" size="dynamic">
      <div className={styles.columns}>
        <div className={styles.details}>
          <div>
            <Heading variant="heading-lg/semibold">Adopt this server's tag</Heading>
            <Text variant="body-md/normal">Represent your favorite server, everywhere you go on Discord.</Text>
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
            <Tooltip text={isAdopted ? "You've already adopted this server's tag" : null} asContainer tag="div">
              <Button
                variant="primary"
                fullWidth
                text="Adopt Tag"
                disabled={isAdopted}
                loading={isPending}
                onClick={() => void submit()}
              />
            </Tooltip>

            <Button variant="secondary" fullWidth text="Edit Profile" onClick={editProfile} />
          </div>
        </div>

        <div className={styles.preview}>
          <TagPreview guildId={guild.id} tag={tag} user={user} />
        </div>
      </div>

      <div className={styles.close}>
        <CloseButton onClick={onClose} />
      </div>
    </ModalRoot>
  );
};
