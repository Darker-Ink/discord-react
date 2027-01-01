import { Avatar, AvatarSizes, StatusTypes, type APINameplateData, type APIProfileUser } from 'discord-mana';
import { NameplatePreview } from './NameplatePreview';
import styles from './NameplateListPreview.module.css';

const SampleRow = ({ isOuter = false }: { isOuter?: boolean }) => (
  <div className={styles.sample} style={{ opacity: isOuter ? 0.7 : 0.85 }}>
    <Avatar
      src={null}
      size={AvatarSizes.SIZE_24}
      status={StatusTypes.ONLINE}
      statusColor="var(--border-subtle)"
      imageClassName={styles.avatar}
      aria-hidden
    />

    <div className={styles.name} style={{ maxWidth: isOuter ? 62 : 72 }} />
  </div>
);

interface NameplateListPreviewProps {
  nameplate: APINameplateData;
  owner: APIProfileUser;
  isHighlighted: boolean;
}

/** A nameplate in the middle of a member list. */
export const NameplateListPreview = (props: NameplateListPreviewProps) => (
  <div className={styles.space}>
    <div className={styles.list}>
      <SampleRow isOuter />
      <SampleRow />
      <NameplatePreview {...props} hasStatus className={styles.nameplate} />
      <SampleRow />
      <SampleRow isOuter />
    </div>
  </div>
);
