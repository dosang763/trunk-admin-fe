import cn from "classnames";
import { useRouter } from "next/router";
import { useCallback, useMemo } from "react";
import { routeActions, TRoute, TRouteSideBar } from "../../features/route/routeSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import SideBarSection from "../commons/SideBarSection";
import DiagramIcon from "../icons/DiagramIcon";
import { checkAllowAccess } from "../../utils/validate";
import { adminNotificationsActions } from "../../features/customerService/notifications/notificationsSlice";

interface Props {
  handleClickTab: () => void;
}

const CustomerSideBarSection = ({ handleClickTab }: Props) => {
  const router = useRouter();
  const accessibilityState = useAppSelector((state) => state.accessibility);
  const { statisticsQA } = useAppSelector((state) => state.adminQuestionAndAnswer);
  const { here: routeHere } = useAppSelector((state) => state.route);
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);

  const dispatch = useAppDispatch();

  const handleResetState = useCallback(
    (route: TRoute) => {
      switch (route) {
        case "/customer-service/notifications":
          dispatch(adminNotificationsActions.resetState());
          break;
        default:
          break;
      }
    },
    [dispatch]
  );

  const handleOnTabClicked = useCallback(
    async (e: React.MouseEvent<HTMLElement>, item: TRouteSideBar, route?: TRoute) => {
      e.preventDefault();
      if (!route) return;
      handleClickTab && handleClickTab();
      if (route === router.pathname) {
        window.location.reload();
      }
      if (item.resetState) {
        handleResetState(route);
      }

      dispatch(routeActions.setRoute(route));
      router.push(route);
    },
    [dispatch, router, handleClickTab, handleResetState]
  );

  const routeArr: TRouteSideBar[] = useMemo(() => {
    return [
      {
        title: "1:1 Q&A",
        route: "/customer-service/question-answer",
        icon: (
          <DiagramIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100":
                routeHere === "/customer-service" ||
                routeHere.includes("/customer-service/question-answer"),
            })}
          />
        ),
      },
      {
        title: "Notifications",
        route: "/customer-service/notifications",
        icon: (
          <DiagramIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/customer-service/notifications"),
            })}
          />
        ),
        resetState: true,
      },
      {
        title: "FAQ",
        route: "/customer-service/faq",
        icon: (
          <DiagramIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/customer-service/faq"),
            })}
          />
        ),
      },
      {
        title: "Delete Account",
        route: "/customer-service/delete-account",
        icon: (
          <DiagramIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/customer-service/delete-account"),
            })}
          />
        ),
      },

      // {
      //     title: "Categories",
      //     route: "/customer-service/categories",
      //     icon: (
      //         <DiagramIcon
      //             className={cn("w-[20px] h-[20px] !fill-white/30", {
      //                 "!fill-white/100": routeHere.includes("/customer-service/categories"),
      //             })}
      //         />
      //     ),
      // },
      {
        title: "Term of Use",
        route: "/customer-service/term-of-use",
        icon: (
          <DiagramIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/customer-service/term-of-use"),
            })}
          />
        ),
      },
      {
        title: "Privacy Policy",
        route: "/customer-service/privacy-policy",
        icon: (
          <DiagramIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/customer-service/privacy-policy"),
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
  //     title="Customer Service"
  //     value="customer"
  //     showRedDot={!!+statisticsQA.countIsRead}
  //     handleClickTab={handleClickTab}
  //     firstRoute={routeAllowAccess[0].route}
  //   >
  //     <div className="flex flex-col">
  //       {routeArr.map((item, i) => {
  //         const isAllowAcess = checkAllowAccess(item.route, menuAllowAdminAccess);
  //         return (
  //           isAllowAcess && (
  //             <a
  //               onClick={(e) => handleOnTabClicked(e, item, item.route)}
  //               key={i}
  //               className={cn("flex justify-between relative items-center px-6 py-3 min-h-[20px]", {
  //                 "!bg-[#363636]":
  //                   routeHere.includes(item.route) ||
  //                   (routeHere === "/customer-service" &&
  //                     item.route === "/customer-service/question-answer"),
  //                 "justify-center": !accessibilityState.bSidebarOn,
  //               })}
  //               href={item.route}
  //             >
  //               {(routeHere.includes(item.route) ||
  //                 (routeHere === "/customer-service" &&
  //                   item.route === "/customer-service/question-answer")) && (
  //                 <div className="active-route"></div>
  //               )}
  //               <div className="flex">
  //                 <div className={cn("ml-3 mr-4 last:mr-0 ")}>{item.icon}</div>
  //                 {accessibilityState.bSidebarOn && (
  //                   <div
  //                     className={cn(
  //                       "font-semibold text-white/50 whitespace-nowrap cursor-pointer overflow-hidden",
  //                       {
  //                         "!text-white":
  //                           routeHere.includes(item.route) ||
  //                           (routeHere === "/customer-service" &&
  //                             item.route === "/customer-service/question-answer"),
  //                       }
  //                     )}
  //                   >
  //                     <div>{item.title}</div>
  //                   </div>
  //                 )}
  //               </div>
  //               {item.route === "/customer-service/question-answer" &&
  //                 !!+statisticsQA.countStatusPending && (
  //                   <div className="w-[15px] h-[15px] bg-[#dc413a] rounded-lg text-[10px] text-white flex justify-center items-center">
  //                     {statisticsQA.countStatusPending}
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

export default CustomerSideBarSection;
