import type { VideoSize } from '@core/types';

interface VideoStep extends VideoSize {
  /** What a voice server calls it. */
  want: number;

  /** Up to this many videos can have it at once. */
  maxVideos: number;
}

/** All videos together shouldn't have more pixels than one in the best quality. */
const STEPS: VideoStep[] = [
  { want: 100, width: 1280, height: 720, maxVideos: 1 },
  { want: 90, width: 896, height: 504, maxVideos: 2 },
  { want: 80, width: 672, height: 378, maxVideos: 3 },
  { want: 70, width: 640, height: 360, maxVideos: 4 },
  { want: 60, width: 512, height: 288, maxVideos: 6 },
  { want: 50, width: 416, height: 234, maxVideos: 9 },
  { want: 40, width: 384, height: 216, maxVideos: 11 },
  { want: 30, width: 320, height: 180, maxVideos: 16 },
  { want: 20, width: 256, height: 144, maxVideos: Infinity },
];

const [BEST] = STEPS;
const WORST = STEPS[STEPS.length - 1];

/** Which quality to ask for when this many people have their camera on. */
export const getVideoWant = (videos: number) => (STEPS.find(({ maxVideos }) => videos <= maxVideos) ?? WORST).want;

/** The size that a video should have when others ask for this quality, and how much of the best one's bits it needs. */
export const getVideoStep = (want: number) => {
  const { width, height } = STEPS.find((step) => want >= step.want) ?? WORST;

  return { width, height, share: (width * height) / (BEST.width * BEST.height) };
};
