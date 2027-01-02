import { animated, useSpring, useTransition } from '@react-spring/web';
import { AccessibilityPreferencesContext, hasAnyModalOpen } from 'discord-mana';
import { useContext, useEffect, type ReactNode } from 'react';
import { useLayers } from '@/features/settings/hooks/useLayers';
import { closeLayer, layersStore } from '@/features/settings/lib/layer/layers';
import { LayerFrame } from './LayerFrame';
import styles from './LayerHost.module.css';

const SPRING = { tension: 447.4, friction: 31 };

/** These close themselves with escape. */
const OVERLAYS = '[role="dialog"]:not([data-layer]), [role="menu"], [role="listbox"]';

const SHOWN = { opacity: 1, scale: 1 };
const BEFORE = { opacity: 0, scale: 1.1 };
const UNDER = { opacity: 0, scale: 0.93 };

interface LayerHostProps {
  /** What the layers cover. */
  children: ReactNode;
}

/** Shows what `openLayer` opens, over everything in it. */
export const LayerHost = ({ children }: LayerHostProps) => {
  const layers = useLayers();
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const isCovered = layers.length > 0;
  const topId = layers.at(-1)?.id;

  const { opacity } = useSpring({ opacity: isCovered ? 0 : 1, config: SPRING });

  const transitions = useTransition(layers, {
    keys: ({ id }) => id,
    from: BEFORE,
    enter: SHOWN,
    update: ({ id }) => (id === topId ? SHOWN : UNDER),
    leave: BEFORE,
    config: SPRING,
  });

  useEffect(() => {
    if (!isCovered) {
      return;
    }

    // Before anything closes, because after that it's too late to know.
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== 'Escape' ||
        event.shiftKey ||
        event.isComposing ||
        hasAnyModalOpen() ||
        document.querySelector(OVERLAYS)
      ) {
        return;
      }

      (layersStore.getState().onCloseRequest ?? closeLayer)();
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });

    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [isCovered]);

  return (
    <div className={styles.host}>
      <animated.div className={styles.base} style={{ opacity }} aria-hidden={isCovered} inert={isCovered}>
        {children}
      </animated.div>

      {transitions(({ opacity: layerOpacity, scale }, { id, Component }) => (
        <animated.div
          className={styles.layer}
          style={{ opacity: layerOpacity, scale: reducedMotion.enabled ? undefined : scale }}
          aria-hidden={id !== topId}
          inert={id !== topId}
        >
          <LayerFrame>
            <Component />
          </LayerFrame>
        </animated.div>
      ))}
    </div>
  );
};
