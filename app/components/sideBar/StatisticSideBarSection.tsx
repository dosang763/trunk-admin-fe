import cn from "classnames";
import { useRouter } from "next/router";
import { useCallback, useMemo } from "react";
import { TRoute, TRouteSideBar, routeActions } from "../../features/route/routeSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { checkAllowAccess } from "../../utils/validate";
import DiagramIcon from "../icons/DiagramIcon";

interface Props {
  handleClickTab: () => void;
}

const StatisticSideBarSection = ({ handleClickTab }: Props) => {
  const router = useRouter();
  const accessibilityState = useAppSelector((state) => state.accessibility);
  const { here: routeHere } = useAppSelector((state) => state.route);
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);

  const dispatch = useAppDispatch();

  const handleOnTabClicked = useCallback(
    (e: React.MouseEvent<HTMLElement>, route?: TRoute) => {
      e.preventDefault();
      if (!route) return;
      handleClickTab && handleClickTab();
      if (route === router.pathname) {
        window.location.reload();
      }

      dispatch(routeActions.setRoute(route));
      router.push(route);
    },
    [dispatch, router, handleClickTab]
  );

  const routeArr: TRouteSideBar[] = useMemo(() => {
    return [
      {
        title: "Overall Stats",
        route: "/statistics/overall-stats",
        icon: (
          <DiagramIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100":
                routeHere === "/" ||
                routeHere === "/statistics" ||
                routeHere.includes("/statistics/overall-stats"),
            })}
          />
        ),
      },
      {
        title: "Platform Overview",
        route: "/statistics/platform-overview",
        icon: (
          <DiagramIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/statistics/platform-overview"),
            })}
          />
        ),
      },
      {
        title: "Referral Stats",
        route: "/statistics/referral-stats",
        icon: (
          <DiagramIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/statistics/referral-stats"),
            })}
          />
        ),
      },
    ];
  }, [routeHere]);

  const routeAllowAccess = useMemo(() => {
    const routes = routeArr.filter((item) => {
      const isAllowAcess = checkAllowAccess(item.route, menuAllowAdminAccess);
      if (isAllowAcess) return item;
    });
    return routes;
  }, [routeArr, menuAllowAdminAccess]);

  return null;
  // return routeAllowAccess.length ? (
  //   <SideBarSection
  //     title="Stats"
  //     value="stats"
  //     handleClickTab={handleClickTab}
  //     firstRoute={routeAllowAccess[0].route}
  //   >
  //     <div className="flex flex-col">
  //       {routeAllowAccess.map((item, i) => {
  //         return (
  //           <a
  //             onClick={(e) => {
  //               handleOnTabClicked(e, item.route);
  //             }}
  //             key={i}
  //             className={cn("flex justify-start relative items-center px-6 py-3 min-h-[20px]", {
  //               "!bg-[#363636]":
  //                 routeHere.includes(item.route) ||
  //                 ((routeHere === "/" || routeHere === "/statistics") &&
  //                   item.route === "/statistics/overall-stats"),
  //               "justify-center": !accessibilityState.bSidebarOn,
  //             })}
  //             href={item.route}
  //           >
  //             {(routeHere.includes(item.route) ||
  //               ((routeHere === "/" || routeHere === "/statistics") &&
  //                 item.route === "/statistics/overall-stats")) && (
  //               <div className="active-route"></div>
  //             )}
  //             <div className={cn("ml-3 mr-4 last:mr-0 ")}>{item.icon}</div>
  //             {accessibilityState.bSidebarOn && (
  //               <div
  //                 className={cn(
  //                   "font-semibold text-white/50 whitespace-nowrap cursor-pointer overflow-hidden",
  //                   {
  //                     "!text-white":
  //                       routeHere.includes(item.route) ||
  //                       ((routeHere === "/" || routeHere === "/statistics") &&
  //                         item.route === "/statistics/overall-stats"),
  //                   },
  //                 )}
  //               >
  //                 {item.title}
  //               </div>
  //             )}
  //           </a>
  //         );
  //       })}
  //     </div>
  //   </SideBarSection>
  // ) : null;
};

export default StatisticSideBarSection;
