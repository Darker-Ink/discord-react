import { LottieIcon, type LottieIconHandle } from 'discord-mana';
import { useEffect, useRef } from 'react';
import type { HoverAnimation, ToggleAnimation } from '@/shared/lib/iconAnimations';

interface IconOptions {
  className?: string;
}

const useIcon = (
  { load, markers }: HoverAnimation | ToggleAnimation,
  hoverMarker: string,
  initialMarker: string,
  { className }: IconOptions,
) => {
  const iconRef = useRef<LottieIconHandle>(null);

  return {
    iconRef,

    icon: (
      <LottieIcon
        ref={iconRef}
        animationData={load}
        markers={markers}
        initialMarker={initialMarker}
        className={className}
      />
    ),

    /** For the button that the icon is in. */
    hoverProps: {
      onMouseEnter: () => iconRef.current?.play(hoverMarker),
      onMouseLeave: () => iconRef.current?.stopIfPlaying(hoverMarker),
    },
  };
};

/** An icon that changes when something is turned on or off. */
export const useToggleIcon = (animation: ToggleAnimation, isOn: boolean, options: IconOptions = {}) => {
  const wasOnRef = useRef(isOn);

  const { iconRef, icon, hoverProps } = useIcon(
    animation,
    isOn ? 'hoverOn' : 'hoverOff',
    isOn ? 'turnOff' : 'turnOn',
    options,
  );

  useEffect(() => {
    if (wasOnRef.current !== isOn) {
      wasOnRef.current = isOn;
      iconRef.current?.play(isOn ? 'turnOn' : 'turnOff');
    }
  }, [iconRef, isOn]);

  return { icon, hoverProps };
};

/** An icon that only moves under the mouse. */
export const useHoverIcon = (animation: HoverAnimation, options: IconOptions = {}) => {
  const { icon, hoverProps } = useIcon(animation, 'hover', 'hover', options);

  return { icon, hoverProps };
};
