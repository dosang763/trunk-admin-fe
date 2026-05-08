import cn from "classnames";
import { useRouter } from "next/router";
import { useCallback, useMemo } from "react";
import { routeActions, TRoute, TRouteSideBar } from "../../features/route/routeSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import SideBarSection from "../commons/SideBarSection";
import { ClaimIcon } from "../icons/ClaimIcon";
import { checkAllowAccess } from "../../utils/validate";

interface Props {
  handleClickTab: () => void;
}

const TransactionSideBarSection = ({ handleClickTab }: Props) => {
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
        title: "Details",
        route: "/transaction/details",
        icon: (
          <ClaimIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100":
                routeHere === "/transaction" || routeHere.includes("/transaction/details"),
            })}
          />
        ),
      },
      {
        title: "NFT List",
        route: "/transaction/nft-list",
        icon: (
          <ClaimIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/transaction/nft-list"),
            })}
          />
        ),
      },
      {
        title: "Minting List",
        route: "/transaction/minting-list",
        icon: (
          <ClaimIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/transaction/minting-list"),
            })}
          />
        ),
      },
      {
        title: "Burning List",
        route: "/transaction/burning-list",
        icon: (
          <ClaimIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/transaction/burning-list"),
            })}
          />
        ),
      },
      {
        title: "Swap List",
        route: "/transaction/swap-list",
        icon: (
          <ClaimIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/transaction/swap-list"),
            })}
          />
        ),
      },
      {
        title: "Wallet List",
        route: "/transaction/wallet-list",
        icon: (
          <ClaimIcon
            className={cn("w-[20px] h-[20px] !fill-white/30", {
              "!fill-white/100": routeHere.includes("/transaction/wallet-list"),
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
  //     title="Transaction"
  //     value="trans"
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
  //                   (routeHere === "/transaction" && item.route === "/transaction/details"),
  //                 "justify-center": !accessibilityState.bSidebarOn,
  //               })}
  //               href={item.route}
  //             >
  //               {(routeHere.includes(item.route) ||
  //                 (routeHere === "/transaction" && item.route === "/transaction/details")) && (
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
  //                         (routeHere === "/transaction" && item.route === "/transaction/details"),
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

export default TransactionSideBarSection;
