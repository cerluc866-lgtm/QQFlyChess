import type { ReactNode, SVGProps } from 'react';
import type { CellType } from '../game/types';

const paths: Record<string, ReactNode> = {
  heart: (
    <path d="M12 20.1S4.7 15.4 4.7 10.2A4.1 4.1 0 0 1 12 7.1a4.1 4.1 0 0 1 7.3 3.1c0 5.2-7.3 9.9-7.3 9.9Z" />
  ),
  chat: (
    <>
      <path d="M5 5.5h14A1.5 1.5 0 0 1 20.5 7v8a1.5 1.5 0 0 1-1.5 1.5h-8l-4.5 3v-3H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5Z" />
      <path d="M8 10h8M8 13h5" />
    </>
  ),
  spark: (
    <>
      <path d="m12 3 2.1 5.4L20 10.5l-5.9 2.1L12 18l-2.1-5.4L4 10.5l5.9-2.1L12 3Z" />
      <path d="M18.5 16.5 19 18l1.5.5-1.5.5-.5 1.5-.5-1.5L16.5 18l1.5-.5.5-1Z" />
    </>
  ),
  duo: (
    <>
      <circle cx="8" cy="9" r="3" />
      <circle cx="16" cy="9" r="3" />
      <path d="M3.5 19c.5-3 2.3-4.6 4.5-4.6s4 1.6 4.5 4.6M11.5 19c.5-3 2.3-4.6 4.5-4.6s4 1.6 4.5 4.6" />
    </>
  ),
  wind: (
    <>
      <path d="M3 8h11.5a3 3 0 1 0-3-3" />
      <path d="M3 12h15a3 3 0 1 1-3 3" />
      <path d="M3 16h7" />
    </>
  ),
  rain: (
    <>
      <path d="M6 15.5a4 4 0 0 1 .7-7.9A5.5 5.5 0 0 1 17.3 9a3.5 3.5 0 0 1 .7 6.5H6Z" />
      <path d="M8 18.5v1.5M12 18.5v2M16 18.5v1.5" />
    </>
  ),
  flag: (
    <>
      <path d="M6 21V4" />
      <path d="M6 4.5c4-2.2 7.5 2.2 12 0v8c-4.5 2.2-8-2.2-12 0" />
    </>
  ),
  home: (
    <>
      <path d="m3.5 10.5 8.5-7 8.5 7" />
      <path d="M5.5 9.5V20h13V9.5M9.5 20v-6h5v6" />
    </>
  ),
  dice: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <circle cx="8.5" cy="8.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="8.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="8.5" cy="15.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="15.5" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19 13.5v-3l-2-.6a7 7 0 0 0-.8-1.9l1-1.8-2.1-2.1-1.8 1a7 7 0 0 0-1.9-.8L10.5 2h-3l-.6 2a7 7 0 0 0-1.9.8l-1.8-1L1.1 6l1 1.8a7 7 0 0 0-.8 1.9L0 10.5v3l2 .6a7 7 0 0 0 .8 1.9l-1 1.8L3.9 20l1.8-1a7 7 0 0 0 1.9.8l.6 2h3l.6-2a7 7 0 0 0 1.9-.8l1.8 1 2.1-2.1-1-1.8a7 7 0 0 0 .8-1.9l2-.6Z" transform="translate(1.5 0) scale(.88)" />
    </>
  ),
  volume: (
    <>
      <path d="M4 10v4h3l4 3V7l-4 3H4Z" />
      <path d="M15 9.5a4 4 0 0 1 0 5M17.5 7a7 7 0 0 1 0 10" />
    </>
  ),
  mute: (
    <>
      <path d="M4 10v4h3l4 3V7l-4 3H4Z" />
      <path d="m16 9 5 6M21 9l-5 6" />
    </>
  ),
  pause: <path d="M9 5v14M15 5v14" />,
  back: <path d="M19 12H5M11 18l-6-6 6-6" />,
  forward: <path d="M5 12h14M13 6l6 6-6 6" />,
  lock: (
    <>
      <rect x="5" y="10" width="14" height="10" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  unlock: (
    <>
      <rect x="5" y="10" width="14" height="10" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 7.4-2" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  edit: (
    <>
      <path d="m4 20 4.2-1 10.6-10.6a2.1 2.1 0 0 0-3-3L5.2 16 4 20Z" />
      <path d="m13.8 7.4 3 3" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
    </>
  ),
  bomb: (
    <>
      <circle cx="11" cy="14" r="6" />
      <path d="M15.5 9.5 18 7M18 7l2-3M17 5l2 1" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.4" />
    </>
  ),
  image: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m4.5 18 5-5 3.2 3.2 2.3-2.3 4.5 4.1" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 8 4-8 4-8-4 8-4Z" />
      <path d="m4 12 8 4 8-4M4 17l8 4 8-4" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6" />
    </>
  ),
  book: (
    <>
      <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22V4.5Z" />
      <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  check: <path d="m5 12 4.5 4.5L19 7" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  share: (
    <>
      <path d="M12 16V4M8 8l4-4 4 4" />
      <path d="M5 13v6h14v-6" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 7v5h-5" />
      <path d="M4.6 17A8 8 0 1 0 20 12" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
      <path d="M16 5.5a3 3 0 0 1 0 5.8M18 14.7c2 .6 3 2.4 3 4.3" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 20 6v5.5c0 5-3.4 8.1-8 9.5-4.6-1.4-8-4.5-8-9.5V6l8-3Z" />
      <path d="m8.5 12 2.3 2.3 4.7-4.6" />
    </>
  ),
  moon: <path d="M20 15.2A8.4 8.4 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2Z" />,
  chevron: <path d="m9 5 7 7-7 7" />,
  heartFill: <path d="M12 20.1S4.7 15.4 4.7 10.2A4.1 4.1 0 0 1 12 7.1a4.1 4.1 0 0 1 7.3 3.1c0 5.2-7.3 9.9-7.3 9.9Z" fill="currentColor" stroke="none" />,
  plane: (
    <>
      <path d="M21 3 3.8 10.4l6.1 2.2L21 3Z" fill="currentColor" stroke="none" />
      <path d="m9.9 12.6 2.1 6.1L21 3 9.9 12.6Z" fill="currentColor" stroke="none" opacity=".72" />
    </>
  )
};

export type IconName = keyof typeof paths;

export function Icon({
  name,
  size = 20,
  className,
  ...props
}: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

export function CellIcon({ type, size = 20 }: { type: CellType; size?: number }) {
  const map: Record<CellType, IconName> = {
    start: 'home',
    task: 'heart',
    tailwind: 'wind',
    turbulence: 'rain',
    finish: 'flag'
  };
  return <Icon name={map[type]} size={size} />;
}

export function PlaneMark({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path d="M21 3 3.8 10.4l6.1 2.2L21 3Z" fill="currentColor" />
      <path d="m9.9 12.6 2.1 6.1L21 3 9.9 12.6Z" fill="currentColor" opacity=".62" />
    </svg>
  );
}
