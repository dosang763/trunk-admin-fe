import cn from "classnames";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TRoute, routeActions } from "../../features/route/routeSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import {
  TShortName,
  useIsExpand,
  useIsSideBarSectionActive,
} from "../../hooks/useIsSideBarSectionActive";
import { ClaimIcon } from "../icons/ClaimIcon";
import DiagramIcon from "../icons/DiagramIcon";
import DropDownIcon from "../icons/DropDownIcon";
import SettingIcon from "../icons/SettingIcon";
import UserBusinessIcon from "../icons/UserBusinessIcon";
import UserIcon from "../icons/UserIcon";

interface Props extends React.BaseHTMLAttributes<HTMLDivElement> {
  title: string;
  value: TShortName;
  firstRoute: TRoute;
  showRedDot?: boolean;
  handleClickTab: () => void;
}

const SideBarSection = ({
  title,
  value,
  firstRoute,
  handleClickTab,
  children,
  showRedDot,
}: Props) => {
  const router = useRouter();
  const accessibilityState = useAppSelector((state) => state.accessibility);
  const { here: routeHere, expandSideBarSection } = useAppSelector((state) => state.route);
  const { countWithdrawPending } = useAppSelector((state) => state.claim);
  const dispatch = useAppDispatch();
  const isActive = useIsSideBarSectionActive(value);
  const isExpand = useIsExpand(value);
  const [bIsOpen, setbIsOpen] = useState<boolean>(isExpand);
  const rfConfigurationSection = useRef<HTMLElement>(null);

  const iconArr: Record<TShortName, JSX.Element> = useMemo(() => {
    return {
      stats: (
        <DiagramIcon
          className={cn("w-[20px] h-[20px] fill-white/30", {
            "!fill-white": routeHere === "/" || routeHere.startsWith("/statistics"),
          })}
        />
      ),
      user: (
        <UserIcon
          className={cn("w-[20px] h-[20px] fill-white/30", {
            "!fill-white": routeHere.includes("/user-management"),
          })}
        />
      ),
      event: (
        <ClaimIcon
          className={cn("w-[20px] h-[20px] fill-white/30", {
            "!fill-white": routeHere.includes("/event"),
          })}
        />
      ),
      trans: (
        <ClaimIcon
          className={cn("w-[20px] h-[20px] fill-white/30", {
            "!fill-white": routeHere.includes("/transaction"),
          })}
        />
      ),
      system: (
        <SettingIcon
          className={cn("w-[20px] h-[20px] fill-white/30", {
            "!fill-white": routeHere.includes("/system-config"),
          })}
        />
      ),
      claim: (
        <ClaimIcon
          className={cn("w-[20px] h-[20px] fill-white/30", {
            "!fill-white": routeHere.includes("/claim-requests"),
          })}
        />
      ),
      customer: (
        <DiagramIcon
          className={cn("w-[20px] h-[20px] fill-white/30", {
            "!fill-white": routeHere.includes("/customer-service"),
          })}
        />
      ),
      admin: (
        <UserBusinessIcon
          className={cn("w-[20px] h-[20px] fill-white/30", {
            "!fill-white": routeHere.includes("/admin-management"),
          })}
        />
      ),
      contents: (
        <ClaimIcon
          className={cn("w-[20px] h-[20px] fill-white/30", {
            "!fill-white": routeHere.includes("/contents"),
          })}
        />
      ),
    };
  }, [routeHere]);

  const handleClickSection = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      e.stopPropagation();
      e.preventDefault();
      handleClickTab && handleClickTab();

      switch (value) {
        case "stats":
          if (routeHere === "/statistics") window.location.reload();
          break;
        case "user":
          if (routeHere === "/user-management") window.location.reload();
          break;
        case "contents":
          if (routeHere === "/contents") window.location.reload();
          break;
        case "event":
          if (routeHere === "/event") window.location.reload();
          break;
        case "trans":
          if (routeHere === "/transaction") window.location.reload();
          break;
        case "system":
          if (routeHere === "/system-config") window.location.reload();
          break;
        case "claim":
          if (routeHere === "/claim-requests") window.location.reload();
          break;
        case "customer":
          if (routeHere === "/customer-service") window.location.reload();
          break;
        case "admin":
          if (routeHere === "/admin-management") window.location.reload();
          break;
        default:
          break;
      }
      dispatch(routeActions.setRoute(firstRoute));
      router.push(firstRoute);
    },
    [handleClickTab, value, routeHere, dispatch, router, firstRoute],
  );

  const handleExpansionToggleClicked = useCallback(() => {
    dispatch(routeActions.updateExpand({ ...expandSideBarSection, [value]: !bIsOpen }));
    setbIsOpen((state) => !state);
  }, [dispatch, expandSideBarSection, value, bIsOpen]);

  useEffect(() => {
    if (isActive) {
      dispatch(routeActions.updateExpand({ ...expandSideBarSection, [value]: isActive }));
      setbIsOpen(isActive);
    }
  }, [isActive]);

  return (
    <section
      ref={rfConfigurationSection}
      className={cn("flex flex-col py-3 items-stretch w-full border-b border-b-[#171717]/[10%]")}
    >
      <div className="flex justify-between items-center min-h-[30px] cursor-pointer">
        <div className="relative flex items-center gap-2 w-full" onClick={handleClickSection}>
          {(value === "system" || value === "claim" || value === "event") && isActive && (
            <div className="active-route"></div>
          )}
          <div className={cn("ml-4 mr-4 last:mr-0")}>{iconArr[value]}</div>
          {showRedDot && <div className="w-[7px] h-[7px] rounded-lg bg-[#dc413a]"></div>}

          {accessibilityState.bSidebarOn && (
            <div
              className={cn(
                "font-semibold text-white/50 whitespace-nowrap cursor-pointer overflow-hidden",
                {
                  "!text-white": isActive || (value === "stats" && routeHere === "/"),
                },
              )}
            >
              {title}
            </div>
          )}
        </div>
        {value !== "system" && value !== "claim" && value !== "event" && (
          <div className="flex flex-row justify-end items-center gap-2 mr-3">
            <div
              className={cn("transition-transform duration-300 rotate-0", {
                "rotate-[180deg]": bIsOpen,
              })}
              onClick={handleExpansionToggleClicked}
            >
              <DropDownIcon className="w-[21px] h-[21px]" />
            </div>
          </div>
        )}
        {value === "claim" && countWithdrawPending !== 0 && (
          <div className="w-[18px] h-[15px] bg-[#dc413a] rounded-lg text-[10px] text-white flex justify-center items-center mr-6">
            {countWithdrawPending}
          </div>
        )}
      </div>
      {value !== "system" && value !== "claim" && value !== "event" && (
        <div
          className={cn("transition-all ease-out duration-300 hidden mt-3 scrollbar-none", {
            " !block": bIsOpen,
          })}
        >
          {children}
        </div>
      )}
    </section>
  );
};

export default SideBarSection;
