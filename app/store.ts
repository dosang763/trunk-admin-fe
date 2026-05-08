import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { createTransform, persistReducer, persistStore } from "redux-persist";
import storage from "./storage";
import accessibilityReducer from "./features/accessibility/accessibilitySlice";
import userActivityTracingReducer from "./features/activityTracking/userTrackingSlice";
import adminActivityTrackingReducer from "./features/activityTracking/adminTrackingSlice";
import authReducer, { TAuthState } from "./features/auth/authSlice";
import claimRequestsReducer from "./features/claim/claimSlice";
import badgeConfigurationReducer from "./features/configuration/badgeConfigurationSlice";
import boxConfigurationReducer from "./features/configuration/boxConfigurationSlice";
import characterAttributeConfigurationReducer from "./features/configuration/characterAttributeConfigurationSlice";
import characterLevelConfigurationReducer from "./features/configuration/characterLevelConfigurationSlice";
import earningReducer from "./features/configuration/earningSlice";
import episodeReducer from "./features/configuration/episodeSlice";
import itemConfigurationReducer from "./features/configuration/itemConfigurationSlice";
import marketFeeReducer from "./features/configuration/marketFeeSlice";
import mintingPolicyConfigurationReducer from "./features/configuration/mintingPolicyConfigurationSlice";
import otherStatReducer from "./features/configuration/otherStatSlice";
import rarityChanceConfigurationReducer from "./features/configuration/rarityChanceConfigurationSlice";
import systemConfigurationReducer from "./features/configuration/systemConfigurationSlice";
import withdrawConfigurationReducer from "./features/configuration/withdrawConfigurationSlice";
import modalSliceReducer from "./features/modal/modal";
import routeReducer from "./features/route/routeSlice";
import permissionReducer from "./features/setting/permissionSlice";
import toastMessageReducer from "./features/toastMessage/toastMessageSlice";
import userReducer from "./features/user/userSlice";
import swapConfigReducer from "./features/configuration/swapSlice";
import poolConfigReducer from "./features/configuration/configPoolSlice";
import { authMiddleware } from "./middlewares/auth";
import { netMiddleware } from "./middlewares/net";
import { staleMiddleware } from "./middlewares/stale";
import { toastMiddleware } from "./middlewares/toast";
import swapRequestsReducer from "./features/swap/swapSlice";
import registrationRewardReducer from "./features/configuration/registrationRewardSlice";
import adminOverallStatisticsReducer from "./features/overallStatistics/overallStatisticSlice";
import adminQuestionAndAnswerReducer from "./features/customerService/question-answer/questionAndAnswerSlice";
import adminReducer from "./features/admin/adminSlice";
import accessOnOffSettingReducer from "./features/configuration/accessOnOffSettingSlice";
import transDetailReducer from "./features/transDetail/transDetailSlice";
import transMintReducer from "./features/transMint/transMintSlice";
import transBurnReducer from "./features/transBurn/transBurnSlice";
import detailBasicInfoReducer from "./features/detailBasicInfo/detailBasicInfoSlice";
import faqReducer from "./features/customerService/faq/faqSlice";
import adminNotificationsReducer from "./features/customerService/notifications/notificationsSlice";
import categoriesReducer from "./features/customerService/categoriesSlice";
import legalReducer from "./features/customerService/legal/legalSlice";
import privacyPolicyReducer from "./features/customerService/privacyPolicySlice";
import distributeNftReducer from "./features/distributeNft/distributeNftSlice";
import memberSanctionsReducer from "./features/memberSanctions/memberSanctionsSlice";
import linktreeConfigReudcer from "./features/configuration/linktreeManagingCategoriesSlice";
import transactionWalletReducer from "./features/transactionWallet/transactionWalletSlice";
import menuManagementReducer from "./features/admin/menuManagementSlice";
import languageManagementReducer from "./features/admin/languageManagementSlice";
import deleteAccountsReducer from "./features/customerService/delete-account/deleteAccountSlice";
import refOverallReducer from "./features/refOverall/refOverallSlice";
import unverifiedMembersReducer from "./features/unverifiedMembers/unverifiedMembersSlice";
import referralManagingReducer from "./features/configuration/referralManagingSlice";
import eventListReducer from "./features/event/eventListSlice";
import eventUserListReducer from "./features/event/eventUserListSlice";
import eventDetailListReducer from "./features/event/eventDetailListSlice";
import comicReducer from "./features/content/comic/comicSlice";
import genreReducer from "./features/content/genre/genreSlice";
import authorReducer from "./features/content/author/authorSlice";
import subscriptionReducer from "./features/SubscriptionManagement/subscriptionSlice";
import transactionReducer from "./features/Transaction/transactionSlice";
import statisticsReducer from "./features/statistics/statisticsSlice";
import previewReducer from "./features/ai-webtoon/preview/previewSlice";
import preview3Reducer from "./features/ai-webtoon/preview3/preview3Slice";
import contentHistoryReducer from "./features/content-history/contentHistorySlice";
import categoryFAQReducer from "./features/customerService/faq/categoryFAQSlice";
import loginHistoryReducer from "./features/detailBasicInfo/loginHistorySlice";
import vipMembershipReducer from "./features/vipMembeship/vipMembershipSlice";
const rootReducer = combineReducers({
  route: routeReducer,
  toastMessage: toastMessageReducer,
  accessibility: accessibilityReducer,
  modal: modalSliceReducer,
  permission: permissionReducer,
  auth: authReducer,
  user: userReducer,
  systemConfiguration: systemConfigurationReducer,
  characterAttributeConfiguration: characterAttributeConfigurationReducer,
  characterLevelConfiguration: characterLevelConfigurationReducer,
  mintingPolicyConfiguration: mintingPolicyConfigurationReducer,
  rarityChanceConfiguration: rarityChanceConfigurationReducer,
  episode: episodeReducer,
  boxConfiguration: boxConfigurationReducer,
  badgeConfiguration: badgeConfigurationReducer,
  itemConfiguration: itemConfigurationReducer,
  otherStat: otherStatReducer,
  earning: earningReducer,
  marketFee: marketFeeReducer,
  withdrawConfiguration: withdrawConfigurationReducer,
  claim: claimRequestsReducer,
  activityTracking: userActivityTracingReducer,
  adminActivityTracking: adminActivityTrackingReducer,
  swapConfig: swapConfigReducer,
  poolConfig: poolConfigReducer,
  swap: swapRequestsReducer,
  registrationReward: registrationRewardReducer,
  adminOverallStatistics: adminOverallStatisticsReducer,
  adminQuestionAndAnswer: adminQuestionAndAnswerReducer,
  adminNotifications: adminNotificationsReducer,
  admin: adminReducer,
  accessOnOffSetting: accessOnOffSettingReducer,
  transDetail: transDetailReducer,
  transMint: transMintReducer,
  transBurn: transBurnReducer,
  detailBasicInfo: detailBasicInfoReducer,
  faq: faqReducer,
  categories: categoriesReducer,
  legal: legalReducer,
  privacyPolicy: privacyPolicyReducer,
  distributeNft: distributeNftReducer,
  memberSanctions: memberSanctionsReducer,
  linktree: linktreeConfigReudcer,
  transactionWallet: transactionWalletReducer,
  menuManagement: menuManagementReducer,
  deleteAccount: deleteAccountsReducer,
  refOverall: refOverallReducer,
  unverifiedMembers: unverifiedMembersReducer,
  referralManaging: referralManagingReducer,
  eventList: eventListReducer,
  eventUserList: eventUserListReducer,
  eventDetailList: eventDetailListReducer,
  comic: comicReducer,
  genre: genreReducer,
  author: authorReducer,
  languageManagement: languageManagementReducer,
  subscription: subscriptionReducer,
  transaction: transactionReducer,
  statistics: statisticsReducer,
  preview: previewReducer,
  preview3: preview3Reducer,
  contentHistory: contentHistoryReducer,
  categoryFAQ: categoryFAQReducer,
  loginHistory: loginHistoryReducer,
  vipMembership: vipMembershipReducer,
});

const authTransform = createTransform<TAuthState, TAuthState>(
  // transform state on its way to being serialized and persisted.
  (inboundState, _key) => {
    const { loginErrorMessage: _, ...rest } = inboundState;
    return rest;
  },
  (outboundState, _key) => {
    return {
      ...outboundState,
      loginErrorMessage: undefined,
    };
  },
  { whitelist: ["auth"] }
);

const persisrConfig = {
  key: "root",
  storage,
  whitelist: ["auth"], // only navigation will be persisted
  transforms: [authTransform],
};
const persistedReducer = persistReducer(persisrConfig, rootReducer);
const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
      // serializableCheck: {
      //   ignoredActions: [
      //     "modalSlice/addToQueue",
      //     accessibilityActions.turnOffAllMenu.name,
      //     "persist/PERSIST",
      //     "persist/REHYDRATE",
      //   ],
      //   ignoredPaths: ["register", "rehydrate"], // optional
      //   ignoreState: true,
      // },
    })
      .concat(netMiddleware)
      .concat(authMiddleware)
      .concat(toastMiddleware)
      .concat(staleMiddleware),
  // .concat(timeoutSchedulerMiddleware)
  // .concat(thunk)
  // .concat(vanillaPromiseMiddleware)
  // .concat(loggerMiddleware),
});

export const persistor = persistStore(store);
export type TRootState = ReturnType<typeof rootReducer>;
export type TAppDispatch = typeof store.dispatch;
export default store;
