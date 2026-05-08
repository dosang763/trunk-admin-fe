import isURL from "validator/lib/isURL";
import { TErrorBadge } from "../features/configuration/badgeConfigurationSlice";
import { convertArrayToEmpty } from "./array";
import { ROUTES, TRoute } from "../features/route/routeSlice";
import { TSystemConfigurationTab } from "../features/configuration/systemConfigurationSlice";
import { TClaimHeaderTabs } from "../features/claim/claimSlice";
import { TShortName } from "../hooks/useIsSideBarSectionActive";
import { DECENTRALIZE_ID, TITLE_SIDEBAR_SECTION } from "../config/decentralize";
import { TMenuAllowAdminAccessData } from "../features/admin/menuManagementAPI";

export const DECIMAL_REGEX = /^(\d{0,4})(\.\d{0,2})?$/;
export const INTEGER_REGEX = /^\d{0,4}$/;
export const ALLOWED_IMAGE = /\.(jpe?g|png)$/i;

export const isEqualZero = (value: number | string) =>
  value.toString().trim().length === 0 ? false : Number(value) === 0;

export const isEmpty = (value: number | string | any) => value.toString().trim().length === 0;

export const isMatchRegex = (value: number | string, regexp: RegExp) =>
  value.toString().match(regexp);

export type TValidateObject<TObject> = {
  key: keyof TObject;
  validateType: ("isEmpty" | "isDuplicate" | "isUndefined" | "isUrl")[];
};

const setErr = (id: string | number | undefined, field: string, message: string) => {
  return {
    id,
    field,
    message,
  };
};

export const isValueInObjectEmpty = <TObject extends { id?: string | number | undefined }>(
  arr: TObject[],
  options: TValidateObject<TObject>[]
) => {
  let result: TErrorBadge = {
    id: undefined,
    field: "",
    message: "",
  };
  const duplicateValue = convertArrayToEmpty(arr, [] as unknown as TObject[keyof TObject]);

  for (let i = 0; i < arr.length; i++) {
    if (result.message) break;
    for (let j = 0; j < options.length; j++) {
      if (result.message) break;
      for (let k = 0; k < options[j].validateType.length; k++) {
        if (result.message) break;
        switch (options[j].validateType[k]) {
          case "isEmpty":
            if (isEmpty(arr[i][options[j].key])) {
              result = setErr(arr[i].id, options[j].key as string, "This field is required");
            }
            break;
          case "isDuplicate": {
            const arrayOfType = duplicateValue[i][
              options[j].key
            ] as unknown as TObject[keyof TObject][];

            const value = arr[i][options[j].key];
            const index = arrayOfType.findIndex(
              (it) => String(it).trim().toLowerCase() === String(value).trim().toLowerCase()
            );
            if (index !== -1) {
              result = setErr(
                arr[i].id,
                options[j].key as string,
                `This badge name is the same as the one in line ${index + 1}`
              );
              break;
            }
            arrayOfType.push(arr[i][options[j].key]);
            break;
          }
          case "isUndefined":
            if (arr[i][options[j].key] === undefined) {
              result = setErr(arr[i].id, options[j].key as string, "This field is required");
            }
            break;
          case "isUrl":
            if (!isURL(arr[i][options[j].key] as string))
              result = setErr(arr[i].id, options[j].key as string, "Invalid URL");
            break;
          default:
            break;
        }
      }
    }
  }

  return result;
};

export const checkAllowAccess = (
  route: TRoute,
  menuAllowAdminAccess: TMenuAllowAdminAccessData[]
): boolean => {
  let data: TMenuAllowAdminAccessData | undefined;
  if (!menuAllowAdminAccess.length) return false;
  switch (route) {
    case "/":
    case "/statistics":
    case "/statistics/overall-stats":
      data = menuAllowAdminAccess.find(
        (item) => item.id === DECENTRALIZE_ID.STATS_OVERALL_STATISTICS
      );
      break;
    case "/statistics/platform-overview":
      data = menuAllowAdminAccess.find(
        (item) => item.id === DECENTRALIZE_ID.STATS_PLATFORM_OVERVIEW
      );
      break;
    case "/statistics/referral-stats":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.STATS_REF_OVERALL);
      break;
    case "/user-management":
    case "/user-management/member-list":
    case "/user-management/member-list/member-details":
    case "/user-management/member-list/member-details/[tableName]":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.USER_MEMBER_LIST);
      break;
    case "/user-management/unverified-members":
      data = menuAllowAdminAccess.find(
        (item) => item.id === DECENTRALIZE_ID.USER_UNVERIFIED_MEMBERS
      );
      break;
    case "/user-management/user-activity":
      data = menuAllowAdminAccess.find(
        (item) => item.id === DECENTRALIZE_ID.USER_ACTIVITY_TRACKING
      );
      break;
    case "/event":
    case "/event/register":
    case "/event/edit":
    case "/event/detail":
    case "/event/user-list":
    case "/event/detail-list":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.EVENT);
      break;
    case "/transaction":
    case "/transaction/details":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.TRANS_DETAIL);
      break;
    case "/transaction/nft-list":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.TRANS_NFT);
      break;
    case "/transaction/minting-list":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.TRANS_MINTING);
      break;
    case "/transaction/burning-list":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.TRANS_BURNING);
      break;
    case "/transaction/swap-list":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.TRANS_SWAP);
      break;
    case "/transaction/wallet-list":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.TRANS_WALLET);
      break;
    case "/customer-service":
    case "/customer-service/question-answer":
    case "/customer-service/question-answer/details":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.CUS_QA);
      break;
    case "/customer-service/notifications":
    case "/customer-service/notifications/details":
    case "/customer-service/notifications/registration":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.CUS_NOTIFICATIONS);
      break;
    case "/customer-service/faq":
    case "/customer-service/faq/registration":
    case "/customer-service/faq/detail":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.CUS_FAQ);
      break;
    case "/customer-service/delete-account":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.CUS_DELETE_ACCOUNT);
      break;
    case "/customer-service/term-of-use":
    case "/customer-service/term-of-use/registration":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.CUS_TERM_OF_USE);
      break;
    case "/customer-service/privacy-policy":
    case "/customer-service/privacy-policy/details":
    case "/customer-service/privacy-policy/registration":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.CUS_PRIVACY_POLICY);
      break;
    case "/admin-management":
    case "/admin-management/admin-list":
    case "/admin-management/admin-list/menu-management":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.ADMIN_LIST);
      break;
    case "/admin-management/admin-activity":
      data = menuAllowAdminAccess.find(
        (item) => item.id === DECENTRALIZE_ID.ADMIN_ACTIVITY_TRACKING
      );
      break;
    case "/contents/comics-management":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.COMIC_MANAGEMENT);
      break;
    case "/contents/author-management":
    case "/contents/author-management/payment-detail":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.AUTHOR_MANAGEMENT);
      break;
    default:
      break;
  }
  if (!data) return false;
  else return true;
};

export const checkTabAllowAccess = (
  tab: string,
  menuAllowAdminAccess: TMenuAllowAdminAccessData[]
): boolean => {
  let data: TMenuAllowAdminAccessData | undefined;
  if (!menuAllowAdminAccess.length) return false;
  switch (tab) {
    case "tab/character":
      data = menuAllowAdminAccess.find(
        (item) => item.id === DECENTRALIZE_ID.SYSTEM_CHARACTER_PROPERTIES
      );
      break;
    case "tab/reward":
      data = menuAllowAdminAccess.find(
        (item) => item.id === DECENTRALIZE_ID.SYSTEM_REWARD_CONFIGURATION
      );
      break;
    case "tab/swap":
      data = menuAllowAdminAccess.find(
        (item) => item.id === DECENTRALIZE_ID.SYSTEM_SWAP_CONFIGURATION
      );
      break;
    case "tab/api-setup":
      data = menuAllowAdminAccess.find(
        (item) => item.id === DECENTRALIZE_ID.SYSTEM_API_SETUP_FOR_TOOMICS
      );
      break;
    case "tab/access-setting":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.SYSTEM_ACCESS_SETTING);
      break;
    case "tab/managing-categories":
      data = menuAllowAdminAccess.find(
        (item) => item.id === DECENTRALIZE_ID.SYSTEM_MANAGING_CATEGORIES
      );
      break;
    case "tab/managing-refLinks":
      data = menuAllowAdminAccess.find(
        (item) => item.id === DECENTRALIZE_ID.SYSTEM_MANAGIN_REFERRAL_LINKS
      );
      break;
    case "0":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.CLAIM_PENDING_REQUEST);
      break;
    case "1":
      data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.CLAIM_HISTORY);
      break;
    default:
      return true;
  }
  if (!data) return false;
  else return true;
};

export const findRouteAllowAccessForLogin = (
  menuAllowAdminAccess: TMenuAllowAdminAccessData[]
): TRoute | null => {
  if (!menuAllowAdminAccess.length) return null;
  const routeForLogin = ROUTES.find((route) => {
    const isAllowAccess = checkAllowAccess(route, menuAllowAdminAccess);
    if (isAllowAccess) return route;
  });
  if (!routeForLogin) return null;
  return routeForLogin;
};

export const findFirstTab = (
  section: "system" | "claim",
  menuAllowAdminAccess: TMenuAllowAdminAccessData[]
): TSystemConfigurationTab | TClaimHeaderTabs | null => {
  let data: TMenuAllowAdminAccessData | undefined;
  if (!menuAllowAdminAccess.length) return null;
  switch (section) {
    case "system":
      data = menuAllowAdminAccess.find(
        (item) => item.label === TITLE_SIDEBAR_SECTION.SYSTEM_CONFIGURATION
      );
      break;
    case "claim":
      data = menuAllowAdminAccess.find(
        (item) => item.label === TITLE_SIDEBAR_SECTION.CLAIM_REQUESTS
      );
      break;
    default:
      return null;
  }
  if (!data) return null;
  return convertTabNameToValue(data.id);
};

const convertTabNameToValue = (id: number): TSystemConfigurationTab | TClaimHeaderTabs | null => {
  switch (id) {
    case DECENTRALIZE_ID.SYSTEM_CHARACTER_PROPERTIES:
      return "tab/character";
    case DECENTRALIZE_ID.SYSTEM_REWARD_CONFIGURATION:
      return "tab/reward";
    case DECENTRALIZE_ID.SYSTEM_SWAP_CONFIGURATION:
      return "tab/swap";
    case DECENTRALIZE_ID.SYSTEM_API_SETUP_FOR_TOOMICS:
      return "tab/api-setup";
    case DECENTRALIZE_ID.SYSTEM_ACCESS_SETTING:
      return "tab/access-setting";
    case DECENTRALIZE_ID.SYSTEM_MANAGING_CATEGORIES:
      return "tab/managing-categories";
    case DECENTRALIZE_ID.SYSTEM_MANAGIN_REFERRAL_LINKS:
      return "tab/managing-refLinks";
    case DECENTRALIZE_ID.CLAIM_PENDING_REQUEST:
      return "0";
    case DECENTRALIZE_ID.CLAIM_HISTORY:
      return "1";
    default:
      return null;
  }
};

export const findFirstRouteChild = (
  section: TShortName,
  menuAllowAdminAccess: TMenuAllowAdminAccessData[]
): TRoute | null => {
  let data: TMenuAllowAdminAccessData | undefined;
  if (!menuAllowAdminAccess.length) return null;
  switch (section) {
    case "stats":
      data = menuAllowAdminAccess.find((item) => item.label === TITLE_SIDEBAR_SECTION.STATISTICS);
      break;
    case "user":
      data = menuAllowAdminAccess.find(
        (item) => item.label === TITLE_SIDEBAR_SECTION.USER_MANAGEMENT
      );
      break;
    case "event":
      data = menuAllowAdminAccess.find((item) => item.label === TITLE_SIDEBAR_SECTION.EVENT);
      break;
    case "contents":
      data = menuAllowAdminAccess.find((item) => item.label === TITLE_SIDEBAR_SECTION.CONTENT);
      break;
    case "trans":
      data = menuAllowAdminAccess.find((item) => item.label === TITLE_SIDEBAR_SECTION.TRANSACTION);
      break;
    case "customer":
      data = menuAllowAdminAccess.find(
        (item) => item.label === TITLE_SIDEBAR_SECTION.CUSTOMER_SERVICE
      );
      break;
    case "admin":
      data = menuAllowAdminAccess.find(
        (item) => item.label === TITLE_SIDEBAR_SECTION.ADMIN_MANAGEMENT
      );
      break;
    default:
      return null;
  }
  if (!data) return null;
  return convertRouteNametoRoute(data.id);
};

const convertRouteNametoRoute = (id: number): TRoute | null => {
  switch (id) {
    case DECENTRALIZE_ID.STATS_OVERALL_STATISTICS:
      return "/statistics/overall-stats";
    case DECENTRALIZE_ID.STATS_PLATFORM_OVERVIEW:
      return "/statistics/platform-overview";
    case DECENTRALIZE_ID.STATS_REF_OVERALL:
      return "/statistics/referral-stats";
    case DECENTRALIZE_ID.USER_MEMBER_LIST:
      return "/user-management/member-list";
    case DECENTRALIZE_ID.USER_UNVERIFIED_MEMBERS:
      return "/user-management/unverified-members";
    case DECENTRALIZE_ID.USER_ACTIVITY_TRACKING:
      return "/user-management/user-activity";
    case DECENTRALIZE_ID.TRANS_DETAIL:
      return "/transaction/details";
    case DECENTRALIZE_ID.TRANS_MINTING:
      return "/transaction/minting-list";
    case DECENTRALIZE_ID.TRANS_BURNING:
      return "/transaction/burning-list";
    case DECENTRALIZE_ID.TRANS_SWAP:
      return "/transaction/swap-list";
    case DECENTRALIZE_ID.TRANS_WALLET:
      return "/transaction/wallet-list";
    case DECENTRALIZE_ID.CUS_QA:
      return "/customer-service/question-answer";
    case DECENTRALIZE_ID.CUS_NOTIFICATIONS:
      return "/customer-service/notifications";
    case DECENTRALIZE_ID.CUS_FAQ:
      return "/customer-service/faq";
    case DECENTRALIZE_ID.CUS_DELETE_ACCOUNT:
      return "/customer-service/delete-account";
    case DECENTRALIZE_ID.CUS_TERM_OF_USE:
      return "/customer-service/term-of-use";
    case DECENTRALIZE_ID.CUS_PRIVACY_POLICY:
      return "/customer-service/privacy-policy";
    case DECENTRALIZE_ID.ADMIN_LIST:
      return "/admin-management/admin-list";
    case DECENTRALIZE_ID.ADMIN_ACTIVITY_TRACKING:
      return "/admin-management/admin-activity";
    case DECENTRALIZE_ID.EVENT:
      return "/event";
    case DECENTRALIZE_ID.COMIC_MANAGEMENT:
      return "/contents/comics-management";
    case DECENTRALIZE_ID.AUTHOR_MANAGEMENT:
      return "/contents/author-management";
    default:
      return null;
  }
};
