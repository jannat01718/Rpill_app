export type PrimaryRoute =
  | "/market"
  | "/launch"
  | "/rooms"
  | "/rewards"
  | "/leaderboard"
  | "/activity"
  | "/account"
  | "/admin";

export type NavIconName =
  | "market"
  | "launch"
  | "rooms"
  | "rewards"
  | "leaderboard"
  | "activity"
  | "account"
  | "admin";

export interface NavigationItem {
  href: PrimaryRoute;
  label: string;
  shortLabel: string;
  icon: NavIconName;
  group: "workspace" | "account" | "operations";
  mobilePrimary?: boolean;
  adminOnly?: boolean;
}

export const navigationItems: readonly NavigationItem[] = [
  { href: "/market", label: "Explore market", shortLabel: "Market", icon: "market", group: "workspace", mobilePrimary: true },
  { href: "/launch", label: "Create token", shortLabel: "Launch", icon: "launch", group: "workspace", mobilePrimary: true },
  { href: "/rooms", label: "Community", shortLabel: "Rooms", icon: "rooms", group: "workspace", mobilePrimary: true },
  { href: "/rewards", label: "Rewards", shortLabel: "Rewards", icon: "rewards", group: "workspace", mobilePrimary: true },
  { href: "/leaderboard", label: "Leaderboard", shortLabel: "Leaders", icon: "leaderboard", group: "workspace" },
  { href: "/activity", label: "Activity", shortLabel: "Activity", icon: "activity", group: "workspace" },
  { href: "/account", label: "Profile", shortLabel: "Account", icon: "account", group: "account", mobilePrimary: true },
  { href: "/admin", label: "Admin panel", shortLabel: "Admin", icon: "admin", group: "operations", adminOnly: true },
] as const;

export const mobilePrimaryNavigation = navigationItems.filter((item) => item.mobilePrimary);
