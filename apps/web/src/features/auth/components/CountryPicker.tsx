import clsx from 'clsx';
import { Clickable, Popout } from 'discord-mana';
import { useRef } from 'react';
import { useStore } from 'zustand';
import { countryStore } from '@/features/auth/lib/country';
import { CountryList } from './CountryList';
import styles from './CountryPicker.module.css';

/** The country in front of a phone number. */
export const CountryPicker = ({ isShown }: { isShown: boolean }) => {
  const country = useStore(countryStore);
  const targetRef = useRef<HTMLDivElement>(null);

  return (
    <Popout
      targetElementRef={targetRef}
      position="bottom"
      // Over the bottom edge of the field.
      spacing={-7}
      renderPopout={({ closePopout }) => (
        <CountryList
          onSelect={(next) => {
            countryStore.setState(next);
            closePopout();
          }}
        />
      )}
    >
      {(popoutProps) => (
        <div className={clsx(styles.picker, isShown && styles.shown)} ref={targetRef} inert={!isShown}>
          <div className={styles.content}>
            <Clickable {...popoutProps} className={styles.country}>
              {country.id} +{country.callingCode}
            </Clickable>

            <div className={styles.separator} />
          </div>
        </div>
      )}
    </Popout>
  );
};
