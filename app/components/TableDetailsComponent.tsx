import classNames from "classnames";
import moment from "moment";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { RARITY } from "../classes/Character";
import { SUPPORTED_NETWORKS } from "../constants/networks";
import {
  TUserWalletActivity,
  TX_HISTORY_TYPE,
  WITHDRAW_STATUS,
  userActivityAsyncActions,
} from "../features/activityTracking/userTrackingSlice";
import { mintingPolicyConfigurationAsyncActions } from "../features/configuration/mintingPolicyConfigurationSlice";
import {
  TMemberSanctionsInfo,
  memberSanctionsActions,
  memberSanctionsAsyncActions,
} from "../features/memberSanctions/memberSanctionsSlice";
import { modalSliceActions } from "../features/modal/modal";
import { swapRequestAsyncActions } from "../features/swap/swapSlice";
import userAPI from "../features/user/userAPI";
import {
  IInquiryHistoryData,
  INftHistory,
  INftTransHisDetailFilter,
  INftTransOrSalesHistory,
  ITokenList,
  ITokenSwap,
  TTokenListFilters,
  getBasicInfoMemberDetail,
  getNFTTransactionHistory,
  getSaleInformation,
  userActions,
  userAsyncActions,
} from "../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { fromDatePicker, toDatePicker } from "../utils/date";
import { formatIntBalance, shortenString } from "../utils/format";
import { getActionName, getAssetField, getFromSubType } from "../utils/userActivityTrackingUtils";
import { capitalizeFirstLetter, convertRarity, removeEmptyElementFromObj } from "../utils/utils";
import { TABLENAME, TTabelName } from "./pages/user-management/MemberDetailsComponent";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import Tooltip from "./bases/Tooltip";
import SearchTerm from "./commons/SearchTerm";
import Table, { IColumn } from "./commons/Table";
import LoadingIcon from "./icons/LoadingIcon";

const listTypeNft = [
  { label: "All", value: "all" },
  { label: "Characters", value: "characters" },
  { label: "Equipment", value: "equipment" },
  { label: "Badges", value: "badge" },
];

const listRarity = [
  { label: "All", value: "all" },
  { label: "Common", value: RARITY.COMMON },
  { label: "Rare", value: RARITY.RARE },
  { label: "Unique", value: RARITY.UNIQUE },
  { label: "Heroic", value: RARITY.HEROIC },
  { label: "Legendary", value: RARITY.LEGENDARY },
];

const listSearchBy = [
  { label: "NFT #", value: "nft" },
  { label: "Owner", value: "owner" },
  { label: "Seller", value: "seller" },
];

const classificationOptions = [
  { label: "All", value: "all" },
  { label: "Spending", value: "spending" },
  { label: "Earning", value: "earning" },
  { label: "Spending(admin)", value: "spending_admin" },
  { label: "Earning(admin)", value: "earning_admin" },
];

const spendingActions = [
  { label: "All", value: "all" },
  { label: "Buy character", value: "BUY_CHARACTER" },
  { label: "Buy equipment", value: "BUY_EQUIPMENT" },
  { label: "Buy badge", value: "BUY_BADGE" },
  { label: "Claim badge", value: "CLAIM_BADGE" },
  { label: "Upgrade equiment", value: "UPGRADE_EQUIPMENT" },
  { label: "Open gift box", value: "OPEN_GIFT_BOX" },
  { label: "Mint new character", value: "MINT_NEW_CHARACTER" },
  { label: "Level up", value: "LEVEL_UP" },
  { label: "Refill stamina", value: "REFILL_STAMINA" },
  { label: "Refill hp", value: "REFILL_HP" },
];

const earningActions = [
  { label: "All", value: "all" },
  { label: "Sell character", value: "SELL_CHARACTER" },
  { label: "Sell equipment", value: "SELL_EQUIPMENT" },
  { label: "Sell badge", value: "SELL_BADGE" },
  { label: "Read to earn", value: "READ_TO_EARN" },
];

const spendingAdminActions = [
  { label: "All", value: "all" },
  { label: "Deduct FLKZ by admins", value: "ADMIN_REQUEST_DEDUCT_SGT" },
  { label: "Deduct EP by admins", value: "ADMIN_REQUEST_DEDUCT_SRT" },
  { label: "Deduct HP by admins", value: "ADMIN_REQUEST_DEDUCT_HP" },
  { label: "Deduct Stamina by admins", value: "ADMIN_REQUEST_DEDUCT_STAMINA" },
  {
    label: "Deduct Characterby admins",
    value: "ADMIN_REQUEST_DEDUCT_CHARACTER",
  },
  { label: "Deduct Equiment by admins", value: "ADMIN_REQUEST_DEDUCT_EQUIPMENT" },
  { label: "Deduct Badge by admins", value: "ADMIN_REQUEST_DEDUCT_BADGE" },
];

const earningAdminActions = [
  { label: "All", value: "all" },
  { label: "Receive FLKZ from admins", value: "ADMIN_REQUEST_PAYMENT_SGT" },
  { label: "Receive EP from admins", value: "ADMIN_REQUEST_PAYMENT_SRT" },
  { label: "Receive HP from admins", value: "ADMIN_REQUEST_PAYMENT_HP" },
  { label: "Receive Stamina from admins", value: "ADMIN_REQUEST_PAYMENT_STAMINA" },
  {
    label: "Receive Character from admins",
    value: "ADMIN_REQUEST_PAYMENT_CHARACTER",
  },
  {
    label: "Receive Equiment from admins",
    value: "ADMIN_REQUEST_PAYMENT_EQUIPMENT",
  },
  { label: "Receive Badge from admins", value: "ADMIN_REQUEST_PAYMENT_BADGE" },
];

interface Props {
  tableName: keyof TTabelName;
  id?: string | string[];
}

const TableDetailsComponent = ({ tableName, id }: Props) => {
  const dispatch = useAppDispatch();
  const {
    nftHistory,
    nftHistoryFilter,
    nftTransHistory,
    nftTransHisDetailFilter,
    saleInformation,
    tokenSwap,
    tokenList,
    tokenListFilters,
    walletTransactionHistory,
    inquiryHistory,
  } = useAppSelector((state) => state.user);
  const { totalAmount } = useAppSelector((state) => state.activityTracking);
  const { list } = useAppSelector((state) => state.mintingPolicyConfiguration);
  const { memberSanctionsInfo, filters } = useAppSelector((state) => state.memberSanctions);

  const [loading, setLoading] = useState<boolean>(false);

  const getStatusField = useCallback((record?: TUserWalletActivity): React.ReactNode => {
    if (!record) return;
    if (record.tx)
      return (
        <a
          href={`${SUPPORTED_NETWORKS[record.chain_id || 5]?.blockExplorerUrls?.[0]}/tx/${
            record.tx
          }`}
          target="blank"
          className="text-[#00A0F2]"
        >
          View in transaction
        </a>
      );
    switch (record.status) {
      case WITHDRAW_STATUS.APPROVED:
        return <>Claim approved</>;
      case WITHDRAW_STATUS.DONE:
        return <>Withdrawn</>;
      case WITHDRAW_STATUS.REJECTED:
        return <>Claim rejected</>;
      case WITHDRAW_STATUS.PENDING:
        return <>Claim submitted</>;

      default:
        break;
    }
  }, []);

  const handleClickResponseDate = useCallback(
    (qaId: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/list-response-qa",
          qaId,
          userId: Number(id),
        })
      );
    },
    [dispatch, id]
  );

  const handleClickPopupPreviewImage = useCallback(
    (urlImage: string) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/preview-image-modal",
          propsState: urlImage,
        })
      );
    },
    [dispatch]
  );

  const columnNFTHistory: IColumn<INftHistory>[] = [
    {
      title: "Date",
      dataIndex: "latestPossessionAt",
      render: (text) => {
        if (!text) return "-";
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Type of NFT",
      dataIndex: "typeOfNft",
      render: (text) => {
        if (!text) return "-";
        return <>{capitalizeFirstLetter(text as string)}</>;
      },
    },
    {
      title: "Img",
      dataIndex: "thumbnailUrl",
      render: (text) => {
        if (!text) return "-";
        return (
          <div className="!my-[-19px] flex items-center justify-center">
            <Image src={String(text)} alt={String(text)} height={42} width={42} />
          </div>
        );
      },
    },
    {
      title: "#NFT",
      dataIndex: "nftId",
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Type(lv)",
      dataIndex: "type",
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Memory",
      dataIndex: "memory",
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Focus",
      dataIndex: "focus",
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Endurance",
      dataIndex: "endurance",
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Luck",
      dataIndex: "luck",
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Bonus",
      dataIndex: "bonus",
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
  ];

  const columnNFTTransOrSalesHistory: IColumn<INftTransOrSalesHistory>[] = [
    {
      title: "Date of Transaction",
      dataIndex: "createdAt",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Payment Method",
      dataIndex: "paymentMethod",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Coins Spent",
      dataIndex: "coinsSpent",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{formatIntBalance(Number(text), 2)}</>;
      },
    },
    {
      title: "Estimated Service Fee",
      dataIndex: "estFee",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{formatIntBalance(Number(text), 2)}</>;
      },
    },
    {
      title: "Transaction Type",
      dataIndex: "nft",
      sortable: false,
      render: (text, item) => {
        if (!text) return "-";
        if (typeof text === "string" || typeof text === "number")
          return <>{capitalizeFirstLetter(String(text))}</>;
        return <>{capitalizeFirstLetter(String(item?.nft.type))}</>;
      },
    },
    {
      title: "#NFT",
      dataIndex: "nft",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        if (typeof text === "string" || typeof text === "number") return <>#{text}</>;
        return <>#{text.id}</>;
      },
    },
    {
      title: "Rarity",
      dataIndex: "rarity",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Level",
      dataIndex: "level",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Mint Count",
      dataIndex: "mintCount",
      sortable: false,
      render: (text) => {
        if (text === null || text === undefined) return "-";
        return (
          <>
            {text}/{list[0]?.maximumMintingTimePerCharacter}
          </>
        );
      },
    },
    {
      title: "From",
      dataIndex: "fromUser",
      sortable: false,
      render: (_, item) => {
        return (
          <div
            className={classNames({
              "text-sky-600": Number(item?.fromUser?.id) === Number(id),
            })}
          >
            {/* <>{item?.fromUser?.email || item?.fromUser?.social?.socialId || "-"}</> */}
          </div>
        );
      },
    },
    {
      title: "To",
      dataIndex: "toUser",
      sortable: false,
      render: (_, item) => {
        return (
          <div
            className={classNames({
              "text-sky-600": Number(item?.toUser?.id) === Number(id),
            })}
          >
            {/* <>{item?.toUser?.email || item?.toUser?.social?.socialId || "-"}</> */}
          </div>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
  ];

  const columnTokenList: IColumn<ITokenList>[] = [
    {
      title: "Time",
      dataIndex: "date",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Partner",
      render: (_, item) => getFromSubType(item as unknown as ITokenList).partner,
    },
    {
      title: "Action",
      dataIndex: "subType",
      sortable: false,
      render: (_, item) => getFromSubType(item as unknown as ITokenList).action,
    },
    {
      title: "Toon Code",
      dataIndex: "toonCode" as any,
      sortable: false,
      render: (_, item) => getFromSubType(item as unknown as ITokenList).toonCode,
    },
    {
      title: "Episode Code",
      dataIndex: "episodeCode" as any,
      sortable: false,
      render: (_, item) => getFromSubType(item as unknown as ITokenList).episodeCode,
    },
    {
      title: "Asset",
      dataIndex: "asset",
      sortable: false,
      render: (_, item) => getFromSubType(item as unknown as ITokenList).asset,
    },
    {
      title: "Reading time",
      dataIndex: "readingTime",
      sortable: false,
      render: (text) =>
        text
          ? `${formatIntBalance(Number(text) / 60, 2)} ${
              Number(text) / 60 === 1 ? "minute" : "minutes"
            }`
          : "-",
    },
    {
      title: "Amount",
      dataIndex: "reward",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Classification",
      dataIndex: "type",
      sortable: false,
      render: (text) => {
        return (
          <div
            className={classNames({
              "text-sky-600": String(text).includes("spending"),
              "text-red-600": String(text).includes("earning"),
            })}
          >
            {capitalizeFirstLetter(String(text))}
          </div>
        );
      },
    },
  ];

  const columnTokenSwap: IColumn<ITokenSwap>[] = [
    {
      title: "Time",
      dataIndex: "createdAt",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "From",
      dataIndex: "fromCoin",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{text === "0" ? <div>EP</div> : <div>FLKZ</div>}</>;
      },
    },
    {
      title: "Amount",
      dataIndex: "fromAmount",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return (
          <Tooltip message={formatIntBalance(Number(text), 4) as string} position="left">
            {formatIntBalance(Number(text), 4)}
          </Tooltip>
        );
      },
    },
    {
      title: "To",
      dataIndex: "toCoin",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{text === "0" ? <div>EP</div> : <div>FLKZ</div>}</>;
      },
    },
    {
      title: "Amount",
      dataIndex: "toAmount",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return (
          <Tooltip message={formatIntBalance(Number(text), 4) as string} position="left">
            {formatIntBalance(Number(text), 4)}
          </Tooltip>
        );
      },
    },
    {
      title: "Swap Fee",
      dataIndex: "swapFee",
      render: (text) => {
        if (!text) return "-";
        return (
          <Tooltip message={formatIntBalance(Number(text), 4) as string} position="left">
            {formatIntBalance(Number(text), 4)}
          </Tooltip>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{capitalizeFirstLetter(String(text))}</>;
      },
    },
  ];

  const columnWalletTransHistory: IColumn<TUserWalletActivity>[] = [
    {
      title: "Time",
      dataIndex: "created_at",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Action",
      dataIndex: "type",
      sortable: false,
      render: (text) => getActionName(text as TX_HISTORY_TYPE),
    },
    {
      title: "Asset",
      sortable: false,
      render: (text, item) => {
        return (
          <Tooltip message={getAssetField(item).full} className="whitespace-nowrap">
            <div className="whitespace-nowrap">{getAssetField(item).shorten}</div>
          </Tooltip>
        );
      },
    },
    {
      title: "Network",
      dataIndex: "chain_id",
      sortable: false,
      render: (text) => (text ? SUPPORTED_NETWORKS[Number(text)]?.chainName : "-"),
    },
    {
      title: "Note",
      dataIndex: "tx",
      sortable: false,
      render: (text, item) => getStatusField(item as TUserWalletActivity),
    },
  ];

  const columnInquiryHistory: IColumn<IInquiryHistoryData>[] = [
    {
      title: "Inquiry Date",
      dataIndex: "createdAt",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Title",
      dataIndex: "title",
      sortable: false,
      render: (text, item) => {
        if (!text) return "-";
        return (
          <Tooltip message={text as string} position="left" className="min-w-[240px]">
            <div
              className="cursor-pointer"
              onClick={() => {
                const newWindow = window.open(
                  `/customer-service/question-answer/details?id=${item?.id}`,
                  "_blank"
                );
                newWindow?.focus();
              }}
            >
              {shortenString(text as string, 30)}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: "File Upload",
      dataIndex: "fileUpload",
      sortable: false,
      render: (images) => {
        if (
          !images ||
          typeof images !== "object" ||
          (typeof images === "object" && images.length === 0)
        )
          return "-";
        return (
          <div className="!my-[-19px] flex items-center justify-center gap-[1px]">
            {/* {images.map((item, index) => (
              <Image
                key={index}
                src={String(item)}
                alt={String(item)}
                height={42}
                width={42}
                onClick={() => handleClickPopupPreviewImage && handleClickPopupPreviewImage(item)}
                className="cursor-pointer mr-2"
              />
            ))} */}
          </div>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{capitalizeFirstLetter(String(text))}</>;
      },
    },
    {
      title: "Handler",
      dataIndex: "handler",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Response Date",
      dataIndex: "responseDate",
      sortable: false,
      render: (text, item) => {
        return (
          <div className="cursor-pointer" onClick={() => handleClickResponseDate(Number(item?.id))}>
            {text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-"}
          </div>
        );
      },
    },
    {
      title: "Confirmation Date",
      dataIndex: "confirmDate",
      sortable: false,
      render: (text) => {
        return <>{text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-"}</>;
      },
    },
  ];

  const columnMemberSanctionsInfo: IColumn<TMemberSanctionsInfo>[] = [];
  // const columnMemberSanctionsInfo: IColumn<TMemberSanctionsInfo>[] = [
  //   {
  //     title: "Actions",
  //     dataIndex: "actions",
  //     render: (text) => {
  //       return <>{text}</>;
  //     },
  //   },
  //   {
  //     title: "Date",
  //     dataIndex: "createdAt",
  //     render: (text) => {
  //       return <>{text}</>;
  //     },
  //   },
  //   {
  //     title: "Sanctions period",
  //     dataIndex: "sanctionsPeriod",
  //     render: (text) => {
  //       return <>{text || "-"}</>;
  //     },
  //   },
  //   {
  //     title: "Reasons",
  //     dataIndex: "reasons",
  //     render: (text) => {
  //       if (!text) return "-";
  //       return (
  //         <Tooltip message={text as string} position="left">
  //           {shortenString(text, 36)}
  //         </Tooltip>
  //       );
  //     },
  //   },
  //   {
  //     title: "Admin notes",
  //     dataIndex: "notes",
  //     render: (text) => {
  //       if (!text) return "-";
  //       return (
  //         <Tooltip message={text as string} position="left">
  //           {shortenString(text, 36)}
  //         </Tooltip>
  //       );
  //     },
  //   },
  //   {
  //     title: "Created by",
  //     dataIndex: "createdBy",
  //     render: (text) => {
  //       return <>{text}</>;
  //     },
  //   },
  // ];

  const handleChangePage = useCallback(
    (page: number) => {
      switch (tableName) {
        case "nftHistory":
          dispatch(userActions.setNftHistoryFilter({ ...nftHistoryFilter, page }));
          break;
        case "nftTransHistory":
          dispatch(userActions.setNftTransFilter({ ...nftTransHisDetailFilter, page }));
          break;
        case "saleInformation":
          dispatch(userActions.setSaleInfoFilter({ ...saleInformation, page }));
          break;
        case "tokenList":
          dispatch(userActions.setTokenListFilter({ ...tokenListFilters, page }));
          break;
        case "tokenSwap":
          dispatch(userActions.setTokenSwapFilter({ ...tokenSwap, page }));
          break;
        case "walletTransactionHistory":
          dispatch(userActions.setWalletTransFilter({ ...walletTransactionHistory, page }));
          break;
        case "inquiryHistory":
          dispatch(userActions.setInquiryHistoryFilter({ ...inquiryHistory, page }));
          break;
        case "memberSanctions":
          dispatch(memberSanctionsActions.setFilters({ ...filters, page }));
          break;
        default:
          break;
      }
    },
    [
      dispatch,
      tableName,
      nftHistoryFilter,
      nftTransHisDetailFilter,
      saleInformation,
      tokenListFilters,
      tokenSwap,
      walletTransactionHistory,
      inquiryHistory,
      filters,
    ]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      switch (tableName) {
        case "nftHistory":
          dispatch(userActions.setNftHistoryFilter({ ...nftHistoryFilter, page, size }));
          break;
        case "nftTransHistory":
          dispatch(userActions.setNftTransFilter({ ...nftTransHisDetailFilter, page, size }));
          break;
        case "saleInformation":
          dispatch(userActions.setSaleInfoFilter({ ...saleInformation, page, size }));
          break;
        case "tokenList":
          dispatch(userActions.setTokenListFilter({ ...tokenListFilters, page, size }));
          break;
        case "tokenSwap":
          dispatch(userActions.setTokenSwapFilter({ ...tokenSwap, page, size }));
          break;
        case "walletTransactionHistory":
          dispatch(
            userActions.setWalletTransFilter({
              ...walletTransactionHistory,
              page,
              size,
            })
          );
          break;
        case "inquiryHistory":
          dispatch(userActions.setInquiryHistoryFilter({ ...inquiryHistory, page, size }));
          break;
        case "memberSanctions":
          dispatch(memberSanctionsActions.setFilters({ ...filters, page, size }));
          break;
        default:
          break;
      }
    },
    [
      dispatch,
      tableName,
      nftHistoryFilter,
      nftTransHisDetailFilter,
      saleInformation,
      tokenListFilters,
      tokenSwap,
      walletTransactionHistory,
      inquiryHistory,
      filters,
    ]
  );

  const handleChangeNftTransFilters = useCallback(
    (value: string | number, keyToChange: keyof INftTransHisDetailFilter) => {
      dispatch(
        userActions.setNftTransFilter({
          ...nftTransHisDetailFilter,
          [keyToChange]: value,
        })
      );
    },
    [dispatch, nftTransHisDetailFilter]
  );

  const handleBlurInputNftTrans = useCallback(
    (value: string | number, keyToChange: keyof INftTransHisDetailFilter) => {
      let datePicked = value;
      if (
        (keyToChange === "fromTime" || keyToChange === "toTime") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(
          userActions.setNftTransFilter({
            ...nftTransHisDetailFilter,
            [keyToChange]: datePicked,
          })
        );
      }
      if (
        (keyToChange === "fromTime" &&
          (!nftTransHisDetailFilter.toTime ||
            moment(datePicked).valueOf() > moment(nftTransHisDetailFilter.toTime).valueOf())) ||
        (keyToChange === "toTime" &&
          moment(datePicked).valueOf() < moment(nftTransHisDetailFilter.fromTime).valueOf())
      )
        dispatch(
          userActions.setNftTransFilter({
            ...nftTransHisDetailFilter,
            fromTime: String(datePicked),
            toTime: String(datePicked),
          })
        );
    },
    [dispatch, nftTransHisDetailFilter]
  );

  const handleClickNftTransSearch = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({ ...nftTransHisDetailFilter });
      dispatch(
        getNFTTransactionHistory({
          ...params,
          page: 1,
          take: nftTransHisDetailFilter.size,
          userId: id,
        })
      );
    } catch {
      return;
    }
  }, [dispatch, nftTransHisDetailFilter, id]);

  const fetchSuggestNftTrans = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({ ...nftTransHisDetailFilter });
      const res = await userAPI.getNFTTransactionHistory({
        ...params,
        page: 1,
        take: nftTransHisDetailFilter.size,
        userId: id,
        search: nftTransHisDetailFilter.search,
        searchBy: nftTransHisDetailFilter.searchBy,
      });
      return {
        total: res.data.total,
        data: res.data.data.map((item) => {
          switch (nftTransHisDetailFilter.searchBy) {
            case "nft":
              return String(item.nft.id);
            case "rarity":
              return convertRarity(item.nft.character.rarity);
            case "level":
              return item.level;
            case "mint-count":
              return item.mintCount;
            case "owner":
              return item.to;
            case "seller":
              return item.from;
            default:
              return null;
          }
        }),
      };
    } catch {
      return null;
    }
  }, [nftTransHisDetailFilter, id]);

  const actionOptions = useMemo(() => {
    dispatch(userActions.resetTokenListFilter());
    if (tokenListFilters.classification === "all") {
      return [
        { label: "All", value: "all" },
        ...spendingAdminActions,
        ...earningAdminActions,
        ...spendingActions,
        ...earningActions,
      ]
        .sort((a, b) => (a === b ? 0 : a.label.localeCompare(b.label)))
        .filter((item, index, arr) => {
          if (index === 0) {
            return true; // Include the first item
          }
          return item.label !== arr[index - 1].label; // Filter out items with the same name
        });
    } else if (tokenListFilters.classification === "spending") {
      return spendingActions;
    } else if (tokenListFilters.classification === "earning") {
      return earningActions;
    } else if (tokenListFilters.classification === "spending_admin") {
      return spendingAdminActions;
    } else if (tokenListFilters.classification === "earning_admin") {
      return earningAdminActions;
    } else {
      return [];
    }
  }, [dispatch, tokenListFilters.classification]);

  const handleChangeTokenListFilters = useCallback(
    (value: string | number, keyToChange: keyof TTokenListFilters) => {
      dispatch(
        userActions.setTokenListFilter({
          ...tokenListFilters,
          [keyToChange]: value,
        })
      );
    },
    [dispatch, tokenListFilters]
  );

  const handleBlurInputTokenList = useCallback(
    (value: string | number, keyToChange: keyof TTokenListFilters) => {
      let datePicked = value;
      if (
        (keyToChange === "from" || keyToChange === "to") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(
          userActions.setTokenListFilter({
            ...tokenListFilters,
            [keyToChange]: datePicked,
          })
        );
      }
      if (
        (keyToChange === "from" &&
          (!tokenListFilters.to ||
            moment(datePicked).valueOf() > moment(tokenListFilters.to).valueOf())) ||
        (keyToChange === "to" &&
          moment(datePicked).valueOf() < moment(tokenListFilters.from).valueOf())
      )
        dispatch(
          userActions.setTokenListFilter({
            ...tokenListFilters,
            from: String(datePicked),
            to: String(datePicked),
          })
        );
    },
    [dispatch, tokenListFilters]
  );

  const handleClickTokenListSearch = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({ ...tokenListFilters });
      await dispatch(
        userActivityAsyncActions.fetchUserActivityTrackingList({
          ...params,
          page: 1,
          take: tokenListFilters.size,
          userId: Number(id),
        })
      );
    } catch {
      return;
    }
  }, [dispatch, tokenListFilters, id]);

  useEffect(() => {
    if (!id || !tableName) return;
    setLoading(true);

    switch (tableName) {
      case "nftHistory":
        Promise.all([
          dispatch(getBasicInfoMemberDetail({ id })),
          dispatch(userActivityAsyncActions.fetchUserActivityTrackingTotalAmount(Number(id))),
          dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation()),
          dispatch(
            userAsyncActions.getNFTHistory({
              page: nftHistoryFilter.page,
              take: nftHistoryFilter.size,
              collection: "all",
              userId: Number(id),
            })
          ),
        ]).then(() => setLoading(false));
        break;
      case "nftTransHistory":
        Promise.all([
          dispatch(getBasicInfoMemberDetail({ id })),
          dispatch(userActivityAsyncActions.fetchUserActivityTrackingTotalAmount(Number(id))),
          dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation()),
          dispatch(
            getNFTTransactionHistory({
              ...nftTransHisDetailFilter,
              page: nftTransHisDetailFilter.page,
              take: nftTransHisDetailFilter.size,
              userId: id,
            })
          ),
        ]).then(() => setLoading(false));
        break;
      case "saleInformation":
        Promise.all([
          dispatch(getBasicInfoMemberDetail({ id })),
          dispatch(userActivityAsyncActions.fetchUserActivityTrackingTotalAmount(Number(id))),
          dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation()),
          dispatch(
            getSaleInformation({
              page: saleInformation.page,
              take: saleInformation.size,
              userId: id,
            })
          ),
        ]).then(() => setLoading(false));
        break;
      case "tokenList":
        Promise.all([
          dispatch(getBasicInfoMemberDetail({ id })),
          dispatch(userActivityAsyncActions.fetchUserActivityTrackingTotalAmount(Number(id))),
          dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation()),
          dispatch(
            userActivityAsyncActions.fetchUserActivityTrackingList({
              ...tokenListFilters,
              page: tokenListFilters.page,
              take: tokenListFilters.size,
              userId: Number(id),
            })
          ),
        ]).then(() => setLoading(false));
        break;
      case "tokenSwap":
        Promise.all([
          dispatch(getBasicInfoMemberDetail({ id })),
          dispatch(userActivityAsyncActions.fetchUserActivityTrackingTotalAmount(Number(id))),
          dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation()),
          dispatch(
            swapRequestAsyncActions.fetchSwapRequestList({
              page: tokenSwap.page,
              take: tokenSwap.size,
              userId: Number(id),
            })
          ),
        ]).then(() => setLoading(false));
        break;
      case "walletTransactionHistory":
        Promise.all([
          dispatch(getBasicInfoMemberDetail({ id })),
          dispatch(userActivityAsyncActions.fetchUserActivityTrackingTotalAmount(Number(id))),
          dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation()),
          dispatch(
            userAsyncActions.getWalletTransactionHistory({
              page: walletTransactionHistory.page,
              take: walletTransactionHistory.size,
              userId: Number(id),
              type: "wallet",
            })
          ),
        ]).then(() => setLoading(false));
        break;
      case "inquiryHistory":
        Promise.all([
          dispatch(getBasicInfoMemberDetail({ id })),
          dispatch(userActivityAsyncActions.fetchUserActivityTrackingTotalAmount(Number(id))),
          dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation()),
          dispatch(
            userAsyncActions.getQAByUserId({
              page: inquiryHistory.page,
              take: inquiryHistory.size,
              id: Number(id),
            })
          ),
        ]).then(() => setLoading(false));
        break;
      case "memberSanctions":
        Promise.all([
          dispatch(getBasicInfoMemberDetail({ id })),
          dispatch(userActivityAsyncActions.fetchUserActivityTrackingTotalAmount(Number(id))),
          dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation()),
          dispatch(
            memberSanctionsAsyncActions.getMemberSanctionsInfo({
              page: filters.page,
              take: filters.size,
              userId: Number(id),
            })
          ),
        ]).then(() => setLoading(false));
        break;
      default:
        break;
    }
  }, [
    dispatch,
    id,
    tableName,
    nftHistoryFilter.page,
    nftHistoryFilter.size,
    nftTransHisDetailFilter.page,
    nftTransHisDetailFilter.size,
    saleInformation.page,
    saleInformation.size,
    tokenListFilters.page,
    tokenListFilters.size,
    tokenSwap.page,
    tokenSwap.size,
    walletTransactionHistory.page,
    walletTransactionHistory.size,
    inquiryHistory.page,
    inquiryHistory.size,
    filters.page,
    filters.size,
  ]);

  return (
    <div
      className={classNames("grid grid-cols-none h-full pb-7 px-9 mt-3", {
        "!grid-rows-[80px_1fr]": tableName !== "nftTransHistory" && tableName !== "tokenList",
        "!grid-rows-[80px_126px_1fr]": tableName === "nftTransHistory" || tableName === "tokenList",
      })}
    >
      <div className="flex flex-row text-[28px] leading-10 font-bold text-[#171717]/90 h-[80px] items-center">
        {TABLENAME[tableName]}{" "}
        {tableName === "nftHistory" &&
          ` | Total Characters:
                                ${nftHistoryFilter.totalNftTypesByUser.totalCharacters} / Equipment:
                                ${nftHistoryFilter.totalNftTypesByUser.totalEquipment} / Badges:
                                ${nftHistoryFilter.totalNftTypesByUser.totalBadge}`}
        {tableName === "nftTransHistory" &&
          ` | Total Transactions: ${
            Number(nftTransHistory.purchaseCount) + Number(nftTransHistory.soldCount)
          } / Purchases: ${nftTransHistory.purchaseCount} / Sold: ${nftTransHistory.soldCount}`}
        {tableName === "saleInformation" &&
          ` | Total Transactions: ${saleInformation.total} / On
                            Sale: ${saleInformation.listingCount} / Offer Sent: ${saleInformation.offerSentCount} / Offer Receive: ${saleInformation.offerReceivedCount}`}
        {tableName === "tokenList" &&
          ` | Total: Earned ${formatIntBalance(
            Number(totalAmount.spendingAndEarning.RTEarning),
            4
          )}EP / Spent ${formatIntBalance(
            Number(totalAmount.spendingAndEarning.GTSpending),
            4
          )}FLKZ, ${formatIntBalance(Number(totalAmount.spendingAndEarning.RTSpending), 4)}EP`}
        {tableName === "walletTransactionHistory" && " | Total: xx FLKZ / xx EP / xx NFT"}
      </div>
      {tableName === "nftTransHistory" && (
        <div className="flex flex-col border-t gap-5 pt-3 pb-3">
          <div className="px-12 gap-12 flex flex-row">
            <Input
              type="date"
              className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
              value={nftTransHisDetailFilter.fromTime}
              min={fromDatePicker(nftTransHisDetailFilter).minDate}
              max={fromDatePicker(nftTransHisDetailFilter).maxDate}
              onChange={(e) => handleChangeNftTransFilters(e.target.value, "fromTime")}
              onBlur={(e) => handleBlurInputNftTrans(e.target.value, "fromTime")}
              placeholder="From"
              required={true}
            />
            <Input
              type="date"
              className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
              value={nftTransHisDetailFilter.toTime}
              min={toDatePicker(nftTransHisDetailFilter).minDate}
              max={toDatePicker(nftTransHisDetailFilter).maxDate}
              onChange={(e) => handleChangeNftTransFilters(e.target.value, "toTime")}
              onBlur={(e) => handleBlurInputNftTrans(e.target.value, "toTime")}
              placeholder={nftTransHisDetailFilter.fromTime ? "" : "To"}
              required={true}
            />
          </div>
          <div className="px-12 gap-8 flex flex-row">
            <SelectBox
              defaultValue={nftTransHisDetailFilter.typeNft}
              options={listTypeNft}
              onChange={(value) => handleChangeNftTransFilters(value, "typeNft")}
              customClassName="text-[14px]"
            />
            <SelectBox
              defaultValue={nftTransHisDetailFilter.rarity}
              options={listRarity}
              onChange={(value) => handleChangeNftTransFilters(value, "rarity")}
              customClassName="text-[14px]"
            />
            <SelectBox
              defaultValue={nftTransHisDetailFilter.searchBy}
              options={listSearchBy}
              onChange={(value) => handleChangeNftTransFilters(value, "searchBy")}
              customClassName="text-[14px]"
            />
            <SearchTerm
              handleChangeInput={(value) => handleChangeNftTransFilters(value, "search")}
              placeHolder={nftTransHisDetailFilter.searchBy}
              defaultValue={nftTransHisDetailFilter.search}
              callbackApi={fetchSuggestNftTrans}
              handleEnterSearch={handleClickNftTransSearch}
            />
            <Button className="btn btn-primary btn-md w-1/2" onClick={handleClickNftTransSearch}>
              Search
            </Button>
          </div>
        </div>
      )}
      {tableName === "tokenList" && (
        <div className="flex flex-col border-t gap-5 pt-3 pb-3">
          <div className="px-12 gap-12 flex flex-row">
            <Input
              type="date"
              className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
              value={tokenListFilters.from}
              min={
                fromDatePicker({
                  fromTime: tokenListFilters.from,
                  toTime: tokenListFilters.to,
                }).minDate
              }
              max={
                fromDatePicker({
                  fromTime: tokenListFilters.from,
                  toTime: tokenListFilters.to,
                }).maxDate
              }
              onChange={(e) => handleChangeTokenListFilters(e.target.value, "from")}
              onBlur={(e) => handleBlurInputTokenList(e.target.value, "from")}
              placeholder="From"
              required={true}
            />
            <Input
              type="date"
              className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
              value={tokenListFilters.to}
              min={
                toDatePicker({
                  fromTime: tokenListFilters.from,
                  toTime: tokenListFilters.to,
                }).minDate
              }
              max={
                toDatePicker({
                  fromTime: tokenListFilters.from,
                  toTime: tokenListFilters.to,
                }).maxDate
              }
              onChange={(e) => handleChangeTokenListFilters(e.target.value, "to")}
              onBlur={(e) => handleBlurInputTokenList(e.target.value, "to")}
              placeholder={tokenListFilters.from ? "" : "To"}
              required={true}
            />
          </div>
          <div className="px-12 gap-8 flex flex-row">
            <SelectBox
              defaultValue={tokenListFilters.classification}
              options={classificationOptions}
              onChange={(value) => handleChangeTokenListFilters(value, "classification")}
              customClassName="text-[14px]"
            />
            <SelectBox
              defaultValue={tokenListFilters.actionType}
              options={actionOptions}
              onChange={(value) => handleChangeTokenListFilters(value, "actionType")}
              customClassName="text-[14px]"
            />
            <Button className="btn btn-primary btn-md w-1/2" onClick={handleClickTokenListSearch}>
              Search
            </Button>
          </div>
        </div>
      )}
      {loading ? (
        <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
          <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
        </div>
      ) : (
        <div className="relative flex flex-col border-t">
          <div className="w-full mt-3">
            {tableName === "nftHistory" && (
              <Table
                displayTotal
                columns={columnNFTHistory}
                data={nftHistory}
                displayIndexNumber
                customBodyTable="text-[15px]"
                isDisplayHeaderCenter={true}
                customDisplayData="flex flex-row items-center justify-center"
                handleChangePage={handleChangePage}
                filter={{ ...nftHistoryFilter }}
                handleChangeItemPerPage={handleChangeItemPerPage}
                isRevertIndexNumber
              />
            )}
            {tableName === "nftTransHistory" && (
              <Table
                displayTotal
                columns={columnNFTTransOrSalesHistory}
                data={nftTransHistory.data}
                displayIndexNumber={true}
                customBodyTable="text-[15px]"
                handleChangePage={handleChangePage}
                filter={{ ...nftTransHisDetailFilter }}
                handleChangeItemPerPage={handleChangeItemPerPage}
                isRevertIndexNumber={true}
              />
            )}
            {tableName === "saleInformation" && (
              <Table
                displayTotal
                columns={columnNFTTransOrSalesHistory}
                data={saleInformation.data}
                displayIndexNumber={true}
                customBodyTable="text-[15px]"
                handleChangePage={handleChangePage}
                filter={{ ...saleInformation }}
                handleChangeItemPerPage={handleChangeItemPerPage}
                isRevertIndexNumber={true}
              />
            )}
            {tableName === "tokenList" && (
              <Table
                displayTotal
                columns={columnTokenList}
                data={tokenList.data}
                displayIndexNumber={true}
                customBodyTable="text-[15px]"
                isDisplayHeaderCenter={true}
                customDisplayData="flex flex-row items-center justify-center"
                handleChangePage={handleChangePage}
                filter={{ ...tokenListFilters }}
                handleChangeItemPerPage={handleChangeItemPerPage}
                isRevertIndexNumber={true}
              />
            )}
            {tableName === "tokenSwap" && (
              <Table
                displayTotal
                columns={columnTokenSwap}
                data={tokenSwap.data}
                displayIndexNumber={true}
                customBodyTable="text-[15px]"
                isDisplayHeaderCenter={true}
                customDisplayData="flex flex-row items-center justify-center"
                handleChangePage={handleChangePage}
                filter={{ ...tokenSwap }}
                handleChangeItemPerPage={handleChangeItemPerPage}
                isRevertIndexNumber={true}
              />
            )}
            {tableName === "walletTransactionHistory" && (
              <Table
                displayTotal
                columns={columnWalletTransHistory}
                data={walletTransactionHistory.data}
                displayIndexNumber={true}
                customBodyTable="text-[15px]"
                isDisplayHeaderCenter={true}
                customDisplayData="flex flex-row items-center justify-center"
                handleChangePage={handleChangePage}
                filter={{ ...walletTransactionHistory }}
                handleChangeItemPerPage={handleChangeItemPerPage}
                isRevertIndexNumber={true}
              />
            )}
            {tableName === "inquiryHistory" && (
              <Table
                displayTotal
                columns={columnInquiryHistory}
                data={inquiryHistory.data}
                displayIndexNumber={true}
                customBodyTable="text-[15px]"
                isDisplayHeaderCenter={true}
                customDisplayData="flex flex-row items-center justify-center"
                handleChangePage={handleChangePage}
                filter={{ ...inquiryHistory }}
                handleChangeItemPerPage={handleChangeItemPerPage}
                isRevertIndexNumber={true}
              />
            )}
            {tableName === "memberSanctions" && (
              <Table
                displayTotal
                columns={columnMemberSanctionsInfo}
                data={memberSanctionsInfo}
                displayIndexNumber={true}
                customBodyTable="text-[15px]"
                isDisplayHeaderCenter={true}
                customDisplayData="flex flex-row items-center justify-center"
                handleChangePage={handleChangePage}
                filter={{ ...filters }}
                handleChangeItemPerPage={handleChangeItemPerPage}
                isRevertIndexNumber={true}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TableDetailsComponent;
