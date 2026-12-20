// Один набор линейных иконок: размер 20, штрих 2, цвет берут от текста
type P = { size?: number; className?: string };
const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const CheckIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const MinusIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M6 12h12" /></svg>
);
export const SearchIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></svg>
);
export const ClockIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="12" r="8" /><path d="M12 7.5V12l3 2" /></svg>
);
export const ArrowUpRightIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M7 17L17 7M8.5 7H17v8.5" /></svg>
);
export const ClipboardIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><rect x="5" y="4.5" width="14" height="17" rx="3" /><path d="M9 4.5V4a1 1 0 011-1h4a1 1 0 011 1v.5M9.5 13.5l2 2 3.5-4" /></svg>
);
export const GridIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></svg>
);
export const ShieldIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M12 3l7 3v5.5c0 4.3-2.9 7.6-7 9.5-4.1-1.9-7-5.2-7-9.5V6l7-3z" /><path d="M9 12l2.2 2.2L15 10.5" /></svg>
);
