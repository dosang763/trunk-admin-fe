import cn from "classnames";
import { useRouter } from "next/router";
import React, { useCallback, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { TRoute, TRouteSideBar, routeActions } from "../../features/route/routeSlice";
import { ClaimIcon } from "../icons/ClaimIcon";
import SideBarSection from "../commons/SideBarSection";
import { checkAllowAccess } from "../../utils/validate";

interface Props {
  handleClickTab: () => void;
}

const ContentSideBarSection: React.FC<Props> = ({ handleClickTab }) => {
  const router = useRouter();
  const accessibilityState = useAppSelector((state) => state.accessibility);
  const { here: routeHere } = useAppSelector((state) => state.route);
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const { countWithdrawByAuthorPending } = useAppSelector((state) => state.claim);

  const dispatch = useAppDispatch();

  const handleOnTabClicked = useCallback(
    (e: React.MouseEvent<HTMLElement>, route?: TRoute) => {
      e.preventDefault();
      if (!route) return;
      handleClickTab && handleClickTab();
      if (route === router.pathname) {
        window.location.replace(router.pathname);
      }

      dispatch(routeActions.setRoute(route));
      router.push(route);
    },
    [dispatch, router, handleClickTab]
  );

  const routeArr: TRouteSideBar[] = useMemo(() => {
    return [
      {
        title: "Comics Management",
        route: "/contents/comics-management",
        icon: (
          <ClaimIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100":
                routeHere === "/contents" || routeHere.includes("/contents/comics-management"),
            })}
          />
        ),
      },
      {
        title: "Author Management",
        route: "/contents/author-management",
        icon: (
          <ClaimIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/contents/author-management"),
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
  //     title="Contents"
  //     value="contents"
  //     handleClickTab={handleClickTab}
  //     firstRoute={routeAllowAccess[0].route}
  //     showRedDot={countWithdrawByAuthorPending !== 0}
  //   >
  //     <div className="flex flex-col">
  //       {routeArr.map((item, index) => {
  //         const isAllowAcess = checkAllowAccess(item.route, menuAllowAdminAccess);
  //         return (
  //           isAllowAcess && (
  //             <a
  //               onClick={(e) => {
  //                 handleOnTabClicked(e, item.route);
  //               }}
  //               key={index}
  //               className={cn("flex justify-start relative items-center px-6 py-3 min-h-[20px]", {
  //                 "!bg-[#363636]":
  //                   routeHere.includes(item.route) ||
  //                   (routeHere === "/contents" && item.route === "/contents/comics-management"),
  //                 "justify-center": !accessibilityState.bSidebarOn,
  //               })}
  //               href={item.route}
  //             >
  //               {(routeHere.includes(item.route) ||
  //                 (routeHere === "/contents" && item.route === "/contents/comics-management")) && (
  //                 <div className="active-route"></div>
  //               )}
  //               <div className={cn("ml-3 mr-4 last:mr-0 ")}>{item.icon}</div>
  //               {accessibilityState.bSidebarOn && (
  //                 <div
  //                   className={cn(
  //                     "font-semibold text-white/50 whitespace-nowrap cursor-pointer overflow-hidden",
  //                     {
  //                       "!text-white":
  //                         routeHere.includes(item.route) ||
  //                         (routeHere === "/contents" &&
  //                           item.route === "/contents/comics-management"),
  //                     }
  //                   )}
  //                 >
  //                   {item.title}
  //                 </div>
  //               )}
  //               {item.route === "/contents/author-management" &&
  //                 countWithdrawByAuthorPending !== 0 && (
  //                   <div className="w-[18px] h-[15px] bg-[#dc413a] rounded-lg text-[10px] text-white flex justify-center items-center ml-2">
  //                     {countWithdrawByAuthorPending}
  //                   </div>
  //                 )}
  //             </a>
  //           )
  //         );
  //       })}
  //     </div>
  //   </SideBarSection>
  // ) : null;
};

export default ContentSideBarSection;
