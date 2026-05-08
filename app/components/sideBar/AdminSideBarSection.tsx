import cn from "classnames";
import { useRouter } from "next/router";
import { useCallback, useMemo } from "react";
import { routeActions, TRoute, TRouteSideBar } from "../../features/route/routeSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
// import SideBarSection from "../commons/SideBarSection";
import UserBusinessIcon from "../icons/UserBusinessIcon";
import { checkAllowAccess } from "../../utils/validate";

interface Props {
  handleClickTab: () => void;
}

const AdminSideBarSection = ({ handleClickTab }: Props) => {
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
        title: "Admin List",
        route: "/admin-management/admin-list",
        icon: (
          <UserBusinessIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100":
                routeHere === "/admin-management" ||
                routeHere.includes("/admin-management/admin-list"),
            })}
          />
        ),
      },
      {
        title: "Admin's Activity Tracking",
        route: "/admin-management/admin-activity",
        icon: (
          <UserBusinessIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/admin-management/admin-activity"),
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
  //     title="Admin Management"
  //     ro="admin"
  //     handleClickTab={handleClickTab}
  //     firstRoute={routeAllowAccess[0].route}
  //   >
  //     <div className="flex flex-col">
  //       {routeArr.map((item, i) => {
  //         const isAllowAcess = checkAllowAccess(item.route, menuAllowAdminAccess);
  //         return (
  //           isAllowAcess && (
  //             <a
  //               onClick={(e) => {
  //                 handleOnTabClicked(e, item.route);
  //               }}
  //               key={i}
  //               className={cn("flex justify-start relative items-center px-6 py-3 min-h-[20px]", {
  //                 "!bg-[#363636]":
  //                   routeHere.includes(item.route) ||
  //                   (routeHere === "/admin-management" &&
  //                     item.route === "/admin-management/admin-list"),
  //                 "justify-center": !accessibilityState.bSidebarOn,
  //               })}
  //               href={item.route}
  //             >
  //               {(routeHere.includes(item.route) ||
  //                 (routeHere === "/admin-management" &&
  //                   item.route === "/admin-management/admin-list")) && (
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
  //                         (routeHere === "/admin-management" &&
  //                           item.route === "/admin-management/admin-list"),
  //                     },
  //                   )}
  //                 >
  //                   {item.title}
  //                 </div>
  //               )}
  //             </a>
  //           )
  //         );
  //       })}
  //     </div>
  //   </SideBarSection>
  // ) : null;
};

export default AdminSideBarSection;
