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
