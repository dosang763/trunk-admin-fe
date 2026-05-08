import { useEffect, useState } from "react";
import { DECENTRALIZE_ID } from "../config/decentralize";
import { useAppSelector } from "./common";
import { TMenuAllowAdminAccessData } from "../features/admin/menuManagementAPI";

export const useAllowAdminAccess = (): boolean => {
  const { here: routeHere } = useAppSelector((state) => state.route);
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const [bAllowAdminAccess, setAllowAdminAccess] = useState<boolean>(false);

  useEffect(() => {
    let data: TMenuAllowAdminAccessData | undefined;
    if (!menuAllowAdminAccess.length) return;
    switch (routeHere) {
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
      case "/event":
      case "/event/register":
      case "/event/edit":
      case "/event/detail":
      case "/event/user-list":
      case "/event/detail-list":
        data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.EVENT);
        break;
      case "/contents":
      case "/contents/comics-management":
      case "/contents/comics-management/[comicId]":
      case "/contents/comics-management/[comicId]/episode-list":
      case "/contents/comics-management/[comicId]/episode-list/upload":
      case "/contents/comics-management/[comicId]/episode-list/[episodeId]":
      case "/contents/comics-management/upload":
      case "/contents/genre-management":
        data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.COMIC_MANAGEMENT);
        break;
      case "/contents/author-management":
      case "/contents/author-management/registration":
      case "/contents/author-management/payment-detail":
        data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.AUTHOR_MANAGEMENT);
        break;
      default:
        setAllowAdminAccess(true);
        return;
    }
    if (!data) setAllowAdminAccess(false);
    else setAllowAdminAccess(true);
  }, [routeHere, menuAllowAdminAccess]);

  return bAllowAdminAccess;
};
