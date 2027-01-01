import { useEffect, useRef, type RefObject } from 'react';
import { setVideoShown } from '@/features/call/lib/shownVideos';
import { getView } from '@/shared/lib/getView';

/** Says how large a video is, so nothing is sent for the ones that nobody sees. Cameras have no stream key. */
export const useVideoShown = (
  elementRef: RefObject<HTMLElement | null>,
  streamKey: string | null,
  userId: string,
  zoom: number,
) => {
  const zoomRef = useRef(zoom);
  const reportRef = useRef<() => void>(undefined);

  useEffect(() => {
    const element = elementRef.current;

    if (!element) {
      return;
    }

    // Observers only see what's in their own window.
    const view = getView(element);
    const tile = {};
    let isVisible = true;

    const report = () => {
      const { devicePixelRatio: ratio } = view;
      const pixelCount = Math.round(element.clientWidth * element.clientHeight * ratio * ratio);

      setVideoShown(
        streamKey,
        userId,
        tile,
        isVisible && pixelCount > 0 ? { pixelCount, zoom: zoomRef.current } : null,
      );
    };

    reportRef.current = report;

    const sizes = new view.ResizeObserver(report);

    const views = new view.IntersectionObserver((entries) => {
      isVisible = entries[entries.length - 1].isIntersecting;
      report();
    });

    sizes.observe(element);
    views.observe(element);

    return () => {
      sizes.disconnect();
      views.disconnect();
      setVideoShown(streamKey, userId, tile, null);
    };
  }, [elementRef, streamKey, userId]);

  useEffect(() => {
    zoomRef.current = zoom;
    reportRef.current?.();
  }, [zoom]);
};
