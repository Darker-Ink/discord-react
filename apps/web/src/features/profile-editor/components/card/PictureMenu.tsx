import { clsx } from 'clsx';
import { IconButton, Menu, MenuItem, PencilIcon, Popout } from 'discord-mana';
import { useRef, useState, type ReactNode } from 'react';
import styles from './PictureMenu.module.css';

export interface PictureMenuItem {
  id: string;
  label: string;
  isDanger?: boolean;
  onClick: () => void;
}

interface PictureMenuProps {
  label: string;
  items: PictureMenuItem[];

  /** Where the button is: in the middle, or in the corner. */
  shape: 'avatar' | 'banner';

  children: ReactNode;
}

/** Opens a menu wherever the picture is pressed. The button in it shows that it can be changed. */
export const PictureMenu = ({ label, items, shape, children }: PictureMenuProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isOpen, setOpen] = useState(false);

  if (items.length === 0) {
    return children;
  }

  return (
    <div
      className={clsx(styles.picture, styles[shape], isOpen && styles.open)}
      onMouseDown={({ target }) => {
        if (!ref.current?.contains(target as Node)) {
          setOpen(true);
        }
      }}
    >
      {children}

      <Popout
        targetElementRef={ref}
        shouldShow={isOpen}
        animation={Popout.Animation.NONE}
        position="right"
        align="top"
        onRequestClose={() => setOpen(false)}
        renderPopout={() => (
          <Menu navId={`profile-${shape}-menu`} aria-label={label} onClose={() => setOpen(false)} onSelect={undefined}>
            {items.map(({ id, label: itemLabel, isDanger = false, onClick }) => (
              <MenuItem key={id} id={id} label={itemLabel} color={isDanger ? 'danger' : 'default'} action={onClick} />
            ))}
          </Menu>
        )}
      >
        {(popoutProps) => (
          <div ref={ref} className={styles.button}>
            <IconButton
              {...popoutProps}
              aria-label={label}
              icon={PencilIcon}
              variant="overlay-secondary"
              size="sm"
              onClick={(event) => {
                event.stopPropagation();
                setOpen((wasOpen) => !wasOpen);
              }}
            />
          </div>
        )}
      </Popout>
    </div>
  );
};
