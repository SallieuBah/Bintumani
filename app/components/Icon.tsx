// Simple line icons drawn for Bintumani. 24px grid, currentColor stroke.
const P: Record<string, React.ReactNode> = {
  Agritech: <><path d="M12 21V10" /><path d="M12 13c-4 0-6-3-6-7 4 0 6 3 6 7Z" /><path d="M12 11c0-4 2-7 6-7 0 4-2 7-6 7Z" /><path d="M5 21h14" /></>,
  Fintech: <><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10 18h4" /><path d="M12 6.5v7" /><path d="M14.2 8.2c-.4-.7-1.2-1-2.2-1-1.2 0-2 .6-2 1.5 0 2 4.4 1 4.4 3 0 1-.9 1.6-2.2 1.6-1 0-1.9-.4-2.3-1.1" /></>,
  Health: <><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10C19.5 15.6 12 20 12 20Z" /><path d="M12 10.5v4M10 12.5h4" /></>,
  Energy: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" /></>,
  Edtech: <><path d="M2.5 9 12 4.5 21.5 9 12 13.5Z" /><path d="M6.5 11v4.5c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3V11" /><path d="M21.5 9v5" /></>,
  Logistics: <><path d="M3 6.5h10.5v9H3Z" /><path d="M13.5 9.5h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>,
  Creative: <><path d="M9 18V5.5l11-2.5V15" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="15" r="2.5" /></>,
  Other: <><circle cx="12" cy="12" r="8.5" /><path d="M12 8v8M8 12h8" /></>,
  apply: <><path d="M6 3h9l4 4v14H6Z" /><path d="M14.5 3v4.5H19" /><path d="M9 12.5h7M9 16h5" /></>,
  build: <><path d="m14.5 6.5 3 3L9 18l-4 1 1-4Z" /><path d="m13 8 3 3" /><path d="M16 4l4 4" /></>,
  pitch: <><path d="M4 4h16v11H4Z" /><path d="M12 15v5M8.5 20h7" /><path d="m8 11 3-3 2 2 3-3" /></>,
  raise: <><path d="M4 20V10M10 20V6M16 20v-6M22 20H2" /><path d="m15 4 4 0 0 4" /><path d="m19 4-6 6" /></>,
  shield: <><path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.4 7.5 10 4.3-1.6 7.5-5.4 7.5-10v-6Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>,
  bank: <><path d="M3 9.5 12 4l9 5.5Z" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18" /></>,
  doc: <><path d="M6 3h9l4 4v14H6Z" /><path d="M9 13l2 2 4-4" /></>,
  chart: <><path d="M4 20V4M4 20h16" /><path d="m7 15 4-4 3 3 5-6" /></>,
  mentor: <><circle cx="9" cy="7.5" r="3" /><path d="M3.5 20c0-3.3 2.5-6 5.5-6s5.5 2.7 5.5 6" /><circle cx="17" cy="9" r="2.3" /><path d="M15.5 14.2c3 .2 5 2.6 5 5.8" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21C9.5 18.4 8.2 15.4 8.2 12S9.5 5.6 12 3Z" /></>,
  phone: <><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18h3" /></>,
  arrow: <><path d="M4 12h15M13 6l6 6-6 6" /></>,
  check: <><path d="m5 12.5 4.5 4.5L19 7.5" /></>,
};

export function Icon({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {P[name] ?? P.Other}
    </svg>
  );
}

export const SECTOR_COLOR: Record<string, string> = {
  Agritech: "#1a9e3f",
  Fintech: "#0b5fb0",
  Health: "#d6455d",
  Energy: "#e8a400",
  Edtech: "#7a4fd1",
  Logistics: "#0f8a8a",
  Creative: "#e0602b",
  Other: "#55665b",
};
