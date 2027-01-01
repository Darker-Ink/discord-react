import { useUserProfileI18n } from './userProfileI18n';
import styles from './UserPopoutLoading.module.css';

const Line = ({ width, height }: { width: number | string; height: number }) => (
  <div className={styles.line} style={{ width, height }} aria-hidden />
);

Line.displayName = 'UserPopoutLoadingLine';

/** The shape of a user's popout, for as long as their profile loads. */
export const UserPopoutLoading = () => {
  const i18n = useUserProfileI18n();

  return (
    <div className={styles.popout} role="status" aria-label={i18n.PROFILE_LOADING}>
      <div className={styles.banner} />
      <div className={styles.avatar} />

      <div className={styles.header}>
        <Line width="55%" height={18} />
        <Line width="35%" height={12} />
      </div>

      <div className={styles.tabs}>
        <Line width={52} height={16} />
        <Line width={72} height={16} />
        <Line width={48} height={16} />
      </div>

      <div className={styles.body}>
        <Line width="90%" height={12} />
        <Line width="75%" height={12} />
        <Line width="85%" height={12} />
        <Line width="60%" height={12} />
      </div>
    </div>
  );
};

UserPopoutLoading.displayName = 'UserPopoutLoading';
