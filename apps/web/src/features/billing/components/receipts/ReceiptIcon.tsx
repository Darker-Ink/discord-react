import { ReceiptIcon as IconKind, type Receipt } from '@discord/core';
import { NitroWheelIcon, ShopIcon, tokens } from 'discord-mana';
import { getAppIconURL } from '@/shared/lib/cdn';
import styles from './ReceiptIcon.module.css';

const ICON_SIZE = 24;
const WHEEL = { size: 'custom', width: 16, height: 16 } as const;

/** A picture of what was bought. */
export const ReceiptIcon = ({ receipt: { icon, sku } }: { receipt: Receipt }) => {
  switch (icon) {
    case IconKind.Nitro:
      return (
        <div className={styles.nitro}>
          <NitroWheelIcon {...WHEEL} color="white" />
        </div>
      );

    case IconKind.NitroBasic:
      return (
        <div className={styles.basic}>
          <NitroWheelIcon {...WHEEL} color={tokens.colors.ICON_DEFAULT} />
        </div>
      );

    case IconKind.Shop:
      return <ShopIcon size="custom" width={20} height={20} color="currentColor" className={styles.shop} />;

    default:
      return sku?.application ? (
        <img
          className={styles.app}
          src={getAppIconURL({ ...sku.application, icon: sku.application.icon ?? null }, 64)}
          width={ICON_SIZE}
          height={ICON_SIZE}
          alt=""
        />
      ) : (
        <div className={styles.basic} />
      );
  }
};
