import type { ReactNode, SVGProps } from "react";

export interface AppIconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

function IconBase({ size = 20, children, ...props }: AppIconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function MenuIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="M4 7h16M4 12h16M4 17h16" /></IconBase>;
}
export function SearchIcon(props: AppIconProps) {
  return <IconBase {...props}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></IconBase>;
}
export function BellIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="M6.5 9a5.5 5.5 0 0 1 11 0c0 6 2.5 6.5 2.5 6.5H4S6.5 15 6.5 9Z" /><path d="M10 19h4" /></IconBase>;
}
export function WalletIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H18v16H6.5A2.5 2.5 0 0 1 4 17.5Z" /><path d="M4 7h14" /><path d="M14 11h6v5h-6a2.5 2.5 0 0 1 0-5Z" /></IconBase>;
}
export function MarketIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="M3 12h3l2-5 4 10 2.5-6 2 3H21" /></IconBase>;
}
export function PlusIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="M12 5v14M5 12h14" /></IconBase>;
}
export function RoomsIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="M5 18.5 3.5 20v-5.3A7.5 7.5 0 1 1 7.3 18H5Z" /></IconBase>;
}
export function GiftIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13" /><path d="M12 7H8.5a2 2 0 1 1 2-2c0 1.2 1.5 2 1.5 2Zm0 0h3.5a2 2 0 1 0-2-2c0 1.2-1.5 2-1.5 2Z" /></IconBase>;
}
export function TrophyIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="M8 4h8v4a4 4 0 0 1-8 0Z" /><path d="M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 12v5M8 20h8M9 17h6" /></IconBase>;
}
export function ActivityIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="M3 12h4l2-5 4 10 2-5h6" /></IconBase>;
}
export function UserIcon(props: AppIconProps) {
  return <IconBase {...props}><circle cx="12" cy="8" r="3" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></IconBase>;
}
export function ShieldIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="M12 3 19 6v5c0 4.5-3 7.5-7 10-4-2.5-7-5.5-7-10V6Z" /><path d="m9.5 12 1.7 1.7 3.5-4" /></IconBase>;
}
export function CloseIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="m6 6 12 12M18 6 6 18" /></IconBase>;
}
export function ChevronDownIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="m7 9.5 5 5 5-5" /></IconBase>;
}
export function XIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="M5 4 19 20M19 4 5 20" /></IconBase>;
}
export function TelegramIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="m21 4-4 16-5.5-4-3 3 .8-5L4 12Z" /><path d="m9.3 14 7.5-6" /></IconBase>;
}
export function DocsIcon(props: AppIconProps) {
  return <IconBase {...props}><path d="M7 3h7l4 4v14H7Z" /><path d="M14 3v5h5M10 12h5M10 16h5" /></IconBase>;
}
