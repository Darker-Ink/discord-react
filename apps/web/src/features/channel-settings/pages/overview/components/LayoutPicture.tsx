import { ForumLayout } from '@discord/core';

/** A drawing of a picture, with a frame, a sun and a hill. */
const PHOTO_GREY = '#c4c4c4';

const Bar = ({ x, y, width }: { x: number; y: number; width: number }) => (
  <rect opacity="0.5" x={x} y={y} width={width} height="8" rx="4" fill="currentColor" />
);

const Dot = ({ x, y }: { x: number; y: number }) => (
  <circle opacity="0.5" cx={x} cy={y} r="2" fill="currentColor" fillOpacity="0.48" />
);

const GridCard = ({ x }: { x: number }) => (
  <g transform={`translate(${x})`}>
    <path opacity="0.5" d="M0 12a12 12 0 0 1 12-12h106a12 12 0 0 1 12 12v71H0z" fill="currentColor" />

    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M57.64 30.39c-2.71 0-4.9 2.1-4.9 4.68V49.1c0 2.58 2.19 4.67 4.9 4.67h14.72c2.7 0 4.9-2.09 4.9-4.67V35.07c0-2.58-2.2-4.68-4.9-4.68zm4.9 7.02a2.4 2.4 0 0 0-2.45-2.34 2.4 2.4 0 0 0-2.45 2.34 2.4 2.4 0 0 0 2.45 2.34 2.4 2.4 0 0 0 2.46-2.34m-1.22 7.01-3.68 4.68h14.72l-3.68-8.18-4.9 5.84z"
      fill={PHOTO_GREY}
    />

    <Bar x={12} y={99} width={106} />
    <Bar x={12} y={123} width={32} />
    <Dot x={54} y={127} />
    <Bar x={64} y={123} width={54} />
    <rect x="0.5" y="0.5" width="129" height="142" rx="11.5" stroke="currentColor" strokeOpacity="0.3" />
  </g>
);

const ListCard = () => (
  <>
    <Bar x={12} y={27.5} width={168} />
    <Bar x={12} y={43.5} width={96} />
    <Bar x={12} y={67.5} width={168} />
    <Bar x={12} y={83.5} width={168} />
    <rect opacity="0.5" x="196" y="27.5" width="64" height="64" rx="8" fill="currentColor" />

    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M222 49.5a4 4 0 0 0-4 4v12a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4v-12a4 4 0 0 0-4-4zm4 6a2 2 0 1 0-4 0 2 2 0 0 0 4 0m-1 6-3 4h12l-3-7-4 5z"
      fill={PHOTO_GREY}
    />

    <Bar x={12} y={107.5} width={32} />
    <Dot x={54} y={111.5} />
    <Bar x={64} y={107.5} width={32} />
    <rect x="0.5" y="16" width="271" height="111" rx="11.5" stroke="currentColor" strokeOpacity="0.3" />
  </>
);

interface LayoutPictureProps {
  layout: ForumLayout;
  className?: string;
}

/** What posts look like in a forum. */
export const LayoutPicture = ({ layout, className }: LayoutPictureProps) => (
  <svg className={className} width="272" height="143" viewBox="0 0 272 143" fill="none" aria-hidden>
    {layout === ForumLayout.GalleryView ? (
      <>
        <GridCard x={0} />
        <GridCard x={142} />
      </>
    ) : (
      <ListCard />
    )}
  </svg>
);
