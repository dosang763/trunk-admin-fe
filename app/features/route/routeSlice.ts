import { CaseReducer, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ReactNode } from "react";

export const ROUTES = [
  "/",
  "/statistics",
  "/statistics/overall-stats",
  "/statistics/platform-overview",
  "/statistics/referral-stats",
  "/user-management",
  "/user-management/member-list",
  "/user-management/member-list/member-details",
  "/user-management/member-list/member-details/[tableName]",
  "/user-management/unverified-members",
  "/user-management/user-activity",
  "/transaction",
  "/transaction/details",
  "/transaction/minting-list",
  "/transaction/burning-list",
  "/transaction/swap-list",
  "/transaction/nft-list",
  "/system-config",
  "/claim-requests",
  "/customer-service",
  "/customer-service/question-answer",
  "/customer-service/question-answer/details",
  "/customer-service/notifications",
  "/customer-service/notifications/details",
  "/customer-service/notifications/registration",
  "/customer-service/notifications/individual-registration",
  "/customer-service/faq",
  "/customer-service/faq/registration",
  "/customer-service/faq/detail",
  // "/customer-service/categories",
  "/customer-service/term-of-use",
  "/customer-service/term-of-use/registration",
  "/customer-service/privacy-policy",
  "/customer-service/privacy-policy/registration",
  "/customer-service/privacy-policy/details",
  "/customer-service/delete-account",
  "/marketing/short-links",
  "/admin-management",
  "/admin-management/admin-list",
  "/admin-management/admin-list/menu-management",
  "/admin-management/admin-activity",
  "/transaction/wallet-list",
  "/event",
  "/event/register",
  "/event/edit",
  "/event/detail",
  "/event/user-list",
  "/event/detail-list",
  "/contents",
  "/contents/comics-management",
  "/contents/comics-management/[comicId]",
  "/contents/comics-management/[comicId]/episode-list",
  "/contents/comics-management/[comicId]/episode-list/upload",
  "/contents/comics-management/[comicId]/episode-list/[episodeId]",
  "/contents/comics-management/upload",
  "/contents/display-management",
  "/contents/genre-management",
  "/contents/author-management",
  "/contents/author-management/registration",
  "/contents/author-management/payment-detail",

  // AI
  "/ai-management",

  "/ai-management/create-character",
  "/ai-management/create-character/[idCharacter]",
  "/ai-management/create-character/[idCharacter]/generated",
  "/ai-management/create-character/[idCharacter]/cut",
  "/ai-management/create-character/refine/[idRefine]",
  "/ai-management/create-character/refine/[idRefine]/refined",
] as const;

export type TRoute = (typeof ROUTES)[number];
export type TRouteSideBar = {
  title: string;
  route: TRoute;
  icon: ReactNode;
  resetState?: boolean;
};

export type TExpandSideBar = {
  [key: string]: boolean;
};

export function isRoute(type: string): type is TRoute {
  return ROUTES.includes(type as TRoute);
}

export type TRouteState = {
  here: TRoute | string;
  expandSideBarSection: TExpandSideBar;
};

const initialState: TRouteState = {
  here: "/",
  expandSideBarSection: {},
};

const _setRoute: CaseReducer<TRouteState, PayloadAction<TRoute | string>> = (state, action) => {
  state.here = action.payload;
};

const _updateExpand: CaseReducer<TRouteState, PayloadAction<TExpandSideBar>> = (state, action) => {
  state.expandSideBarSection = action.payload;
};

const routeSlice = createSlice({
  name: "route",
  initialState,
  reducers: {
    setRoute: _setRoute,
    updateExpand: _updateExpand,
  },
});

export const routeActions = routeSlice.actions;

export default routeSlice.reducer;
