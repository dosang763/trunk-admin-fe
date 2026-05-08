import { useAppSelector } from "./common";

export const SHORT_NAME = [
  "stats",
  "user",
  "trans",
  "system",
  "claim",
  "customer",
  "admin",
  "event",
  "contents",
  "ai",
] as const;
export type TShortName = (typeof SHORT_NAME)[number];

export const useIsSideBarSectionActive = (value: string, parentRoute: string): boolean => {
  return value.includes(parentRoute);
};

export const useIsExpand = (value: string): boolean => {
  const { expandSideBarSection } = useAppSelector((state) => state.route);
  return expandSideBarSection[value];
};
