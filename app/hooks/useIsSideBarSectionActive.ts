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
] as const;
export type TShortName = (typeof SHORT_NAME)[number];

export const useIsSideBarSectionActive = (value: TShortName): boolean => {
  const { here: routeHere } = useAppSelector((state) => state.route);
  return (
    (value === "stats" && routeHere.startsWith("/statistics")) ||
    (value === "user" && routeHere.includes("/user-management")) ||
    (value === "trans" && routeHere.includes("/transaction")) ||
    (value === "system" && routeHere.includes("/system-config")) ||
    (value === "claim" && routeHere.includes("/claim-requests")) ||
    (value === "customer" && routeHere.includes("/customer-service")) ||
    (value === "admin" && routeHere.includes("/admin-management")) ||
    (value === "event" && routeHere.includes("/event")) ||
    (value === "contents" && routeHere.includes("/contents"))
  );
};

export const useIsExpand = (value: TShortName): boolean => {
  const { expandSideBarSection } = useAppSelector((state) => state.route);
  return expandSideBarSection[value];
};
