import type { NavIconName } from "@/config/navigation";
import { ActivityIcon, GiftIcon, MarketIcon, PlusIcon, RoomsIcon, ShieldIcon, TrophyIcon, UserIcon } from "@/components/icons/AppIcons";

export function NavIcon({ name, size = 19 }: { name: NavIconName; size?: number }) {
  switch (name) {
    case "market": return <MarketIcon size={size} />;
    case "launch": return <PlusIcon size={size} />;
    case "rooms": return <RoomsIcon size={size} />;
    case "rewards": return <GiftIcon size={size} />;
    case "leaderboard": return <TrophyIcon size={size} />;
    case "activity": return <ActivityIcon size={size} />;
    case "account": return <UserIcon size={size} />;
    case "admin": return <ShieldIcon size={size} />;
  }
}
