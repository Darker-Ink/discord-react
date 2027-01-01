import { intl, t } from '@discord/i18n';
import {
  ChevronSmallDownIcon,
  Disclosure,
  DisclosurePanel,
  DisclosureTrigger,
  Divider,
  FocusRing,
  Text,
} from 'discord-mana';
import { useOverwrites } from '@/features/channel-settings/pages/permissions/hooks/useOverwrites';
import { setAdvancedOpen, useAdvancedOpen } from '@/features/channel-settings/pages/permissions/lib/advancedStore';
import styles from './AdvancedPermissions.module.css';
import { OverwriteEditor } from './OverwriteEditor';
import { OverwriteList } from './OverwriteList';

/** Every permission of everyone who has their own. */
export const AdvancedPermissions = () => {
  const { selected } = useOverwrites();

  return (
    <>
      <Divider className={styles.divider} />

      <Disclosure isExpanded={useAdvancedOpen()} onExpandedChange={setAdvancedOpen}>
        <h2 className={styles.heading}>
          <FocusRing>
            <DisclosureTrigger className={styles.trigger}>
              <Text variant="body-lg/semibold" className={styles.title}>
                {intl.string(t.CHANNEL_PERMISSIONS_ADVANCED_PERMISSIONS)}

                <ChevronSmallDownIcon
                  size="custom"
                  width={20}
                  height={20}
                  color="currentColor"
                  className={styles.chevron}
                />
              </Text>
            </DisclosureTrigger>
          </FocusRing>
        </h2>

        <DisclosurePanel className={styles.panel}>
          <div className={styles.permissions}>
            <OverwriteList />
            <OverwriteEditor key={selected.id} overwrite={selected} />
          </div>
        </DisclosurePanel>
      </Disclosure>
    </>
  );
};
