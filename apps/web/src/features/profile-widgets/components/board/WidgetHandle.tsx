import { getProfileWidgetKey, isApplicationWidget, type ProfileWidget } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  AccessibilityPreferencesContext,
  Clickable,
  DragIcon,
  HiddenVisually,
  Menu,
  MenuGroup,
  MenuItem,
  Popout,
  RichTooltip,
  TrashIcon,
} from 'discord-mana';
import { useContext, useId, useRef, type Key, type ReactNode, type RefObject } from 'react';
import { removeWidget } from '@/features/profile-widgets/lib/editWidgets';
import { removeWidgetModal } from '@/features/profile-widgets/lib/widgetModals';
import type { Sortable } from '@/shared/components/Sortable';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import styles from './WidgetHandle.module.css';

interface WidgetHandleProps {
  widget: ProfileWidget;
  title: string;
  index: number;
  sortable: Sortable;

  /** The whole widget, which follows the mouse. */
  widgetRef: RefObject<HTMLElement | null>;
}

const emphasizeHook = (text: ReactNode, key: Key) => <strong key={key}>{text}</strong>;

/** Next to a widget of the user. Dragging it moves the widget, and a click opens its menu. */
export const WidgetHandle = ({ widget, title, index, sortable, widgetRef }: WidgetHandleProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const { keyboardModeEnabled } = useContext(AccessibilityPreferencesContext);
  const applicationId = isApplicationWidget(widget) ? widget.data.application_id : null;
  const copyIdItem = useCopyIdItem(intl.string(t.COPY_ID_APP), applicationId ?? '', { isIconLast: true });
  const { ref: handleRef, onKeyDown, onBlur } = sortable.getHandleProps(index);

  const remove = (event: { shiftKey?: boolean }) => {
    if (event.shiftKey) {
      removeWidget(getProfileWidgetKey(widget));
    } else {
      void removeWidgetModal.open({ widget });
    }
  };

  return (
    <div ref={ref} className={styles.handle} {...sortable.getSourceProps(index, widgetRef)}>
      <Popout
        targetElementRef={ref}
        position="right"
        align="top"
        renderPopout={({ closePopout }) => (
          <Menu
            navId="widget-menu"
            aria-label={intl.string(t.WIDGETS_ACTIONS_MENU_LABEL)}
            className={styles.menu}
            onClose={closePopout}
            onSelect={undefined}
          >
            <MenuGroup>
              {applicationId && copyIdItem}

              <MenuItem
                id="remove"
                color="danger"
                label={intl.string(t.WIDGETS_REMOVE_WIDGETS)}
                icon={TrashIcon}
                action={remove}
              />
            </MenuGroup>
          </Menu>
        )}
      >
        {(triggerProps) => (
          <RichTooltip
            ariaHidden
            position="top"
            body={
              <span className={styles.tooltip}>
                <span>
                  {intl.format(
                    keyboardModeEnabled
                      ? t.WIDGETS_DRAG_CLICK_TOOLTIP_KEYBOARD_MOVE
                      : t.WIDGETS_DRAG_CLICK_TOOLTIP_MOVE,
                    { emphasizeHook },
                  )}
                </span>

                <span>{intl.format(t.WIDGETS_DRAG_CLICK_TOOLTIP_MANAGE, { emphasizeHook })}</span>
              </span>
            }
          >
            <Clickable
              {...triggerProps}
              innerRef={handleRef}
              className={styles.button}
              aria-label={intl.formatToPlainString(t.WIDGETS_DRAG_CLICK_TOOLTIP_ARIA_LABEL, { widgetTitle: title })}
              aria-describedby={hintId}
              aria-keyshortcuts="Control+D, Meta+D"
              onBlur={onBlur}
              onKeyDown={(event) => {
                onKeyDown(event);

                if (!event.defaultPrevented) {
                  triggerProps.onKeyDown(event);
                }
              }}
            >
              <DragIcon size="sm" />
              <HiddenVisually id={hintId}>{intl.string(t.WIDGETS_DRAG_A11Y_HINT)}</HiddenVisually>
            </Clickable>
          </RichTooltip>
        )}
      </Popout>
    </div>
  );
};
