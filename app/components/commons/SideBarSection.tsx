import cn from "classnames";
import { useRouter } from "next/router";
import { useCallback, useEffect, useRef, useState } from "react";
import { TRoute, routeActions } from "../../features/route/routeSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { useIsExpand } from "../../hooks/useIsSideBarSectionActive";
import DropDownIcon from "../icons/DropDownIcon";
import { useIsActive } from "@/app/hooks/useIsActive";
import Link from "next/link";
import { IChild } from "@/app/features/admin/menuManagementAPI";

interface Props extends React.BaseHTMLAttributes<HTMLDivElement> {
  title: string;
  keyRoute: string;
  route: TRoute | string;
  icon?: React.ReactNode;
  showRedDot?: boolean;
  subMenu?: IChild[];
  handleClickTab: () => void;
}

const SideBarSection = ({
  title,
  keyRoute,
  route,
  icon,
  showRedDot,
  subMenu,
  handleClickTab,
}: Props) => {
  const router = useRouter();
  const routeHere = router.pathname;
  const accessibilityState = useAppSelector((state) => state.accessibility);
  const { expandSideBarSection } = useAppSelector((state) => state.route);
  const { countWithdrawPending } = useAppSelector((state) => state.claim);
  const dispatch = useAppDispatch();
  const isActive = useIsActive({ to: route, relative: true });
  const isExpand = useIsExpand(keyRoute);

  const [bIsOpen, setbIsOpen] = useState<boolean>(isExpand);
  const rfConfigurationSection = useRef<HTMLElement>(null);
  const isSubMenu = subMenu && subMenu.length > 0;

  const handleClickSection = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      e.stopPropagation();
      e.preventDefault();

      // If there are submenus, toggle expansion instead of navigating
      if (isSubMenu) {
        dispatch(routeActions.updateExpand({ ...expandSideBarSection, [keyRoute]: !bIsOpen }));
        setbIsOpen((state) => !state);
        return;
      }

      // If no submenus, proceed with normal navigation
      handleClickTab?.();
      dispatch(routeActions.setRoute(route));
      router.push(route);
    },
    [
      handleClickTab,
      keyRoute,
      routeHere,
      dispatch,
      router,
      route,
      isSubMenu,
      expandSideBarSection,
      bIsOpen,
    ]
  );

  const handleExpansionToggleClicked = useCallback(() => {
    dispatch(routeActions.updateExpand({ ...expandSideBarSection, [keyRoute]: !bIsOpen }));
    setbIsOpen((state) => !state);
  }, [dispatch, expandSideBarSection, keyRoute, bIsOpen]);

  useEffect(() => {
    if (isActive) {
      dispatch(routeActions.updateExpand({ ...expandSideBarSection, [keyRoute]: isActive }));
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
          {(keyRoute === "system" || keyRoute === "claim" || keyRoute === "event") && isActive && (
            <div className="active-route"></div>
          )}
          <div className={cn("ml-4 mr-4 last:mr-0")}>{icon}</div>
          {showRedDot && <div className="w-[7px] h-[7px] rounded-lg bg-[#dc413a]"></div>}

          {accessibilityState.bSidebarOn && (
            <div
              className={cn(
                "font-semibold text-white/50 whitespace-nowrap cursor-pointer overflow-hidden",
                {
                  "!text-white": isActive,
                }
              )}
            >
              {title}
            </div>
          )}
        </div>
        {subMenu?.length ? (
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
        ) : null}
        {keyRoute === "claim" && countWithdrawPending !== 0 && (
          <div className="w-[18px] h-[15px] bg-[#dc413a] rounded-lg text-[10px] text-white flex justify-center items-center mr-6">
            {countWithdrawPending}
          </div>
        )}
      </div>
      {keyRoute !== "system" && keyRoute !== "claim" && keyRoute !== "event" && (
        <div
          className={cn("transition-all ease-out duration-300 hidden mt-3 scrollbar-none", {
            " !block": bIsOpen,
          })}
        >
          {subMenu?.length && (
            <div className="flex flex-col ">
              {subMenu
                .sort((a, b) => a.menu.order - b.menu.order)
                .map((item, i) => {
                  return (
                    <Link passHref key={i} href={item.menu.route}>
                      <div
                        className={cn(
                          "flex justify-start relative items-center px-6 py-3 min-h-[20px]",
                          {
                            "!bg-[#363636]":
                              routeHere.includes(item.menu.route) &&
                              item.menu.route === "/statistics/overall-stats",
                            "justify-center": !accessibilityState.bSidebarOn,
                          }
                        )}
                      >
                        {routeHere.includes(item.menu.route) && (
                          <div className="active-route"></div>
                        )}
                        <div className={cn("ml-3 mr-4 last:mr-0 ")}>•</div>
                        {accessibilityState.bSidebarOn && (
                          <div
                            className={cn(
                              "font-semibold text-white/50 whitespace-nowrap cursor-pointer overflow-hidden",
                              {
                                "!text-white": routeHere.includes(item.menu.route),
                              }
                            )}
                          >
                            {item.menu.label}
                          </div>
                        )}
                      </div>
                    </Link>
                  );
                })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default SideBarSection;
