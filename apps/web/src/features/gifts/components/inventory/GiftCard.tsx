import { getGiftGroupKey, getGiftPlan, isGiftClaimed, PlanInterval, type GiftGroup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, Clickable, Spinner } from 'discord-mana';
import { useId, useState } from 'react';
import { GiftBox } from '@/features/gifts/components/box/GiftBox';
import { GiftIcon } from '@/features/gifts/components/accept/GiftIcon';
import { getGiftableName } from '@/features/gifts/lib/giftNames';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { CreateLinkRow } from './CreateLinkRow';
import styles from './GiftCard.module.css';
import { GiftLinkRow } from './GiftLinkRow';

const getTitle = ({ gifts, planId }: GiftGroup) => {
  const skuName = getGiftableName(gifts[0]!) ?? '';
  const plan = getGiftPlan({ subscription_plan_id: planId });

  return plan
    ? intl.formatToPlainString(
        plan.interval === PlanInterval.Month
          ? t.GIFT_INVENTORY_SUBSCRIPTION_MONTHS
          : t.GIFT_INVENTORY_SUBSCRIPTION_YEARS,
        { skuName, intervalCount: plan.interval_count },
      )
    : skuName;
};

/** All the gifts of one kind. A click shows the links that the user made for them. */
export const GiftCard = ({ group }: { group: GiftGroup }) => {
  const { skuId, planId, style, gifts } = group;
  const bodyId = useId();
  const [isOpen, setOpen] = useState(false);
  const [isHovered, setHovered] = useState(false);
  const [shownAt] = useState(() => Date.now());

  const loadable = useClientStore('gifts', (state) => state.links[getGiftGroupKey(skuId, planId)]);

  const links = (loadable?.value ?? []).filter((link) => !isGiftClaimed(link) && (link.gift_style ?? null) === style);
  const Chevron = isOpen ? ChevronSmallUpIcon : ChevronSmallDownIcon;

  const toggle = () => {
    if (!isOpen) {
      void client.gifts.loadLinks(group, { force: (loadable?.loadedAt ?? 0) < shownAt });
    }

    setOpen(!isOpen);
  };

  return (
    <div className={styles.card}>
      <Clickable
        className={styles.header}
        aria-expanded={isOpen}
        aria-controls={isOpen ? bodyId : undefined}
        onClick={toggle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {style === null ? (
          <GiftIcon gift={{ sku_id: skuId }} size="medium" />
        ) : (
          <GiftBox style={style} isPlaying={isHovered} className={styles.box} />
        )}

        <div className={styles.names}>
          <div className={styles.name}>{getTitle(group)}</div>
          <div className={styles.count}>{intl.format(t.GIFT_INVENTORY_COPIES, { copies: gifts.length })}</div>
        </div>

        <Chevron size="md" color="currentColor" className={styles.chevron} />
      </Clickable>

      {isOpen && (
        <div id={bodyId} className={styles.body}>
          {loadable?.isLoading ? (
            <Spinner className={styles.loading} />
          ) : (
            <>
              {links.length < gifts.length && <CreateLinkRow group={group} />}

              {links.map((link) => (
                <GiftLinkRow key={link.code} link={link} />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
};
