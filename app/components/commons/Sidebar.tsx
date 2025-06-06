import cn from "classnames";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useRef } from "react";
import { LOCAL_STORAGE_KEYS } from "../../classes/Storage";
import { accessibilityActions } from "../../features/accessibility/accessibilitySlice";
import { menuManagementActions } from "../../features/admin/menuManagementSlice";
import { authActions } from "../../features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { useProfileUser } from "../../hooks/useProfileUser";
import { useWindowResizeMobile } from "../../hooks/useWindowReiszeMobile";
import ExpiredTimeClock from "../ExpiredTimeClock";
import HalfArrowLeftIcon from "../icons/HalfArrowLeftIcon";
import LogoutIcon from "../icons/LogoutIcon";
import { rolesOption } from "../modals/CreateAdminAccountModal";
// import {
//   AdminSideBarSection,
//   ClaimRequestSideBarSection,
//   ContentSideBarSection,
//   CustomerSideBarSection,
//   EventSideBarSection,
//   StatisticSideBarSection,
//   SystemConfigSideBarSection,
//   TransactionSideBarSection,
//   UserSideBarSection,
// } from "../sideBar";
import SideBarSection from "./SideBarSection";
import MenuMultiIcon from "../../../public/svg/menu-sidebar.svg";
import HomeIcon from "../../../public/svg/home.svg";

export default function Sidebar(): React.ReactElement {
  const router = useRouter();
  const accessibilityState = useAppSelector((state) => state.accessibility);
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const user = useProfileUser();
  const isMobile = useWindowResizeMobile(1025);

  const dispatch = useAppDispatch();

  const rSideBar = useRef<HTMLDivElement>(null);

  const handleOnClicked = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
  }, []);

  const handleOnCloseBtnClicked = useCallback(() => {
    dispatch(accessibilityActions.toggleSidebar());
  }, [dispatch]);

  const handleOnLogoutBtnClicked = useCallback(() => {
    dispatch(menuManagementActions.resetMenuAllowAdminAccess());
    dispatch(authActions.logout());
    router.push("/login");
  }, [dispatch, router]);

  const handleSideBarScroll = useCallback(() => {
    window &&
      window.localStorage.setItem(
        LOCAL_STORAGE_KEYS.sideBarScrollPosition,
        JSON.stringify(rSideBar.current?.scrollTop) || ""
      );
  }, []);

  useEffect(() => {
    const sideBarScrollPositionStorage =
      window && window.localStorage.getItem(LOCAL_STORAGE_KEYS.sideBarScrollPosition);
    const initPositionSideBar = JSON.parse(
      sideBarScrollPositionStorage ? sideBarScrollPositionStorage : "0"
    );
    rSideBar.current?.scrollTo(0, Number(initPositionSideBar));
  }, []);

  console.log(menuAllowAdminAccess);

  const renderContent = useCallback((): React.ReactElement => {
    return (
      <div
        className={cn(
          "w-[270px] h-screen sticky top-0 left-0 z-50 shrink-0 grow-0",
          "flex flex-col justify-between items-stretch",
          "transition-[width] duration-500",
          {
            "!w-[110px]": !accessibilityState.bSidebarOn,
            "!w-[13px]": isMobile && !accessibilityState.bSidebarOn,
          },
          "bg-sidebar text-white"
        )}
        onClick={handleOnClicked}
      >
        {(!isMobile || accessibilityState.bSidebarOn) && (
          <div className="flex flex-col justify-between h-full">
            <div
              ref={rSideBar}
              className={cn("flex flex-col overflow-x-hidden overflow-y-auto scrollbar-thin")}
            >
              <div className="flex justify-center py-5">
                {accessibilityState.bSidebarOn ? (
                  <div className="max-w-[225px] w-[210px] h-[62px] relative">
                    <Link href="/" passHref>
                      <Image
                        src={`${process.env.NEXT_PUBLIC_IMAGE_SERVER}/public/images/TOO3-banner.png`}
                        layout="fill"
                        alt="logo"
                        className="cursor-pointer"
                      />
                    </Link>
                  </div>
                ) : (
                  <div className="w-[54px] h-[54px] relative">
                    <Link href="/" passHref>
                      <Image
                        src={`${process.env.NEXT_PUBLIC_IMAGE_SERVER}/public/images/star-icon.svg`}
                        layout="fill"
                        alt="logo-sm"
                        className="cursor-pointer"
                      />
                    </Link>
                  </div>
                )}
              </div>
              <div className="flex flex-col">
                {/* <StatisticSideBarSection handleClickTab={handleSideBarScroll} />
                <UserSideBarSection handleClickTab={handleSideBarScroll} />
                <ContentSideBarSection handleClickTab={handleSideBarScroll} />
                <EventSideBarSection handleClickTab={handleSideBarScroll} />
                <TransactionSideBarSection handleClickTab={handleSideBarScroll} />
                <SystemConfigSideBarSection handleClickTab={handleSideBarScroll} />
                <ClaimRequestSideBarSection handleClickTab={handleSideBarScroll} />
                <CustomerSideBarSection handleClickTab={handleSideBarScroll} />
                <AdminSideBarSection handleClickTab={handleSideBarScroll} /> */}
                {menuAllowAdminAccess.map((menu) => {
                  return (
                    <SideBarSection
                      title={menu.label}
                      keyRoute={menu.key}
                      icon={menu.key === "menu_stat" ? <HomeIcon /> : <MenuMultiIcon />}
                      handleClickTab={handleSideBarScroll}
                      route={menu.route}
                      subMenu={menu.children}
                    ></SideBarSection>
                  );
                })}
              </div>
            </div>
            <div
              className={cn(
                "grid gap-x-2 px-6 py-5 bg-[#363636]",
                accessibilityState.bSidebarOn
                  ? "grid-cols-[auto_auto_1fr] "
                  : "grid-rows-[auto_1fr] gap-y-3"
              )}
            >
              <div className="w-8 h-8 rounded-full row-span-2 justify-self-center self-center bg-white flex items-center justify-center">
                {user && (
                  <p className="font-bold text-[#171717]/80">
                    {user.username?.slice(0, 1).toUpperCase()}
                  </p>
                )}
              </div>
              <div
                className={cn("text-[14px] leading-[20px] font-bold text-[#E8E8E8]", {
                  hidden: !accessibilityState.bSidebarOn,
                })}
              >
                {user.username}
              </div>
              <div
                className={cn(
                  "row-span-2 self-start",
                  accessibilityState.bSidebarOn ? "justify-self-end" : ""
                )}
              >
                <div
                  className={cn("flex flex-col items-center gap-1", {
                    "gap-3": !accessibilityState.bSidebarOn,
                  })}
                >
                  <div onClick={handleOnLogoutBtnClicked}>
                    <LogoutIcon className="w-[13px] h-[13px]" />
                  </div>
                  <ExpiredTimeClock />
                </div>
              </div>
              <div
                className={cn("text-[12px] leading-[18px] text-[#5D5D5D]", {
                  hidden: !accessibilityState.bSidebarOn,
                })}
              >
                {rolesOption.find((item) => item.value === user.role)?.label || ""}
              </div>
            </div>
          </div>
        )}
        <div
          onClick={handleOnCloseBtnClicked}
          className={cn(
            "absolute right-0 top-10 -mr-[13px] w-[26px] h-[26px] rounded-full grow-0 shrink-0 cursor-pointer",
            "flex justify-center items-center",
            "bg-white shadow-lg border border-slate-200"
          )}
        >
          <div
            className={cn("grow-0 shrink-0 w-icon-xs h-icon-xs", {
              "rotate-180": !accessibilityState.bSidebarOn,
            })}
          >
            <HalfArrowLeftIcon className="fill-icon-primary w-full h-full" />
          </div>
        </div>
      </div>
    );
  }, [
    accessibilityState.bSidebarOn,
    handleOnClicked,
    handleOnCloseBtnClicked,
    handleOnLogoutBtnClicked,
    user,
    handleSideBarScroll,
    isMobile,
  ]);

  return <>{renderContent()}</>;
}
