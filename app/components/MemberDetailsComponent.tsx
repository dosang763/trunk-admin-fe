import classNames from "classnames";
import moment from "moment";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { SUPPORTED_NETWORKS } from "../constants/networks";
import { listLoginSNS } from "../constants/social";
import {
  TUserWalletActivity,
  TX_HISTORY_TYPE,
  WITHDRAW_STATUS,
  userActivityAsyncActions,
} from "../features/activityTracking/userTrackingSlice";
import { adminActions } from "../features/admin/adminSlice";
import { mintingPolicyConfigurationAsyncActions } from "../features/configuration/mintingPolicyConfigurationSlice";
import { detailBasicInfoActions } from "../features/detailBasicInfo/detailBasicInfoSlice";
import { distributeNftActions } from "../features/distributeNft/distributeNftSlice";
import {
  TMemberSanctionsInfo,
  memberSanctionsAsyncActions,
} from "../features/memberSanctions/memberSanctionsSlice";
import { modalSliceActions } from "../features/modal/modal";
import { swapRequestAsyncActions } from "../features/swap/swapSlice";
import {
  IInquiryHistoryData,
  INftHistory,
  INftTransOrSalesHistory,
  ITokenList,
  ITokenSwap,
  getBasicInfoMemberDetail,
  getNFTTransactionHistory,
  getSaleInformation,
  userAsyncActions,
  userActions,
} from "../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenAddress, shortenString } from "../utils/format";
import { getActionName, getAssetField, getFromSubType } from "../utils/userActivityTrackingUtils";
import { capitalizeFirstLetter } from "../utils/utils";
import { Button } from "./bases/Button";
import Tooltip from "./bases/Tooltip";
import Table, { IColumn } from "./commons/Table";
import LoadingIcon from "./icons/LoadingIcon";

export type TTabelName = {
  nftHistory: string;
  nftTransHistory: string;
  saleInformation: string;
  tokenList: string;
  tokenSwap: string;
  walletTransactionHistory: string;
  inquiryHistory: string;
  memberSanctions: string;
};

export const TABLENAME: TTabelName = {
  nftHistory: "NFT History",
  nftTransHistory: "NFT Transaction History",
  saleInformation: "NFT Sales Information",
  tokenList: "Token List",
  tokenSwap: "Token Swap",
  walletTransactionHistory: "ENE Wallet Transaction History",
  inquiryHistory: "Inquiry History",
  memberSanctions: "Member Sanctions",
};

interface Props {
  email?: string | string[];
  id?: string | string[];
}

const MemberDetails = ({ email, id }: Props) => {
  const dispatch = useAppDispatch();
  const {
    memberDetail,
    nftHistory,
    nftHistoryFilter,
    nftTransHistory,
    saleInformation,
    tokenSwap,
    tokenList,
    walletTransactionHistory,
    inquiryHistory,
  } = useAppSelector((state) => state.user);

  const { totalAmount } = useAppSelector((state) => state.activityTracking);
  const { list } = useAppSelector((state) => state.mintingPolicyConfiguration);
  const { memberSanctionsInfo } = useAppSelector((state) => state.memberSanctions);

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
        }),
      );
    },
    [dispatch, id],
  );

  const handleClickPopupPreviewImage = useCallback(
    (urlImage: string) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/preview-image-modal",
          propsState: urlImage,
        }),
      );
    },
    [dispatch],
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
          <div className="!my-[-19px] flex items-center justify-start">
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
              "text-sky-600": item?.fromUser?.id === memberDetail.id,
            })}
          >
            <>{item?.fromUser?.email || item?.fromUser?.social?.socialId || "-"}</>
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
              "text-sky-600": item?.toUser?.id === memberDetail.id,
            })}
          >
            <>{item?.toUser?.email || item?.toUser?.social?.socialId || "-"}</>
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
                  "_blank",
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
          <div className="!my-[-19px] flex items-center justify-start gap-[1px]">
            {images.map((item, index) => (
              <Image
                key={index}
                src={String(item)}
                alt={String(item)}
                height={42}
                width={42}
                onClick={() => handleClickPopupPreviewImage && handleClickPopupPreviewImage(item)}
                className="cursor-pointer mr-2"
              />
            ))}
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

  const columnMemberSanctionsInfo: IColumn<TMemberSanctionsInfo>[] = [
    {
      title: "Actions",
      dataIndex: "actions",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Sanctions period",
      dataIndex: "sanctionsPeriod",
      render: (text) => {
        return <>{text || "-"}</>;
      },
    },
    {
      title: "Reasons",
      dataIndex: "reasons",
      render: (text) => {
        if (!text) return "-";
        return (
          <Tooltip message={text as string} position="left">
            {shortenString(text, 36)}
          </Tooltip>
        );
      },
    },
    {
      title: "Admin notes",
      dataIndex: "notes",
      render: (text) => {
        if (!text) return "-";
        return (
          <Tooltip message={text as string} position="left">
            {shortenString(text, 36)}
          </Tooltip>
        );
      },
    },
    {
      title: "Created by",
      dataIndex: "createdBy",
      render: (text) => {
        return <>{text}</>;
      },
    },
  ];

  const handleClickPopupRequest = useCallback(() => {
    dispatch(adminActions.resetAdminRequestStats());
    dispatch(modalSliceActions.addToQueue({ type: "popup/admin-request", userId: Number(id) }));
  }, [dispatch, id]);

  const handleClickPopupDistribute = useCallback(() => {
    dispatch(distributeNftActions.resetState());
    dispatch(modalSliceActions.addToQueue({ type: "popup/distribute-nft", userId: Number(id) }));
  }, [dispatch, id]);

  const handleClickPopupMemberSanctions = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/member-sanctions",
      }),
    );
  }, [dispatch]);

  const handleClickPopupChangePassword = useCallback(() => {
    dispatch(
      modalSliceActions.addToFirstIndexOfQueue({
        type: "popup/change-password",
        propsState: {
          id,
          email: memberDetail.email,
        },
      }),
    );
  }, [dispatch, id, memberDetail.email]);

  const handleClickView = useCallback(
    (tableName: keyof TTabelName) => {
      const newWindow = window.open(
        `/user-management/member-list/member-details/${tableName}?email=${encodeURIComponent(
          String(email),
        )}&id=${id}`,
        "_blank",
      );
      newWindow?.focus();
    },
    [email, id],
  );

  const handleClickLoginCount = useCallback(() => {
    dispatch(detailBasicInfoActions.resetFilterLoginHistory());
    dispatch(modalSliceActions.addToQueue({ type: "popup/login-history", userId: Number(id) }));
  }, [dispatch, id]);

  const handleClickWalletIntegrationTime = useCallback(() => {
    dispatch(detailBasicInfoActions.resetFilterWalletHistory());
    dispatch(modalSliceActions.addToQueue({ type: "popup/wallet-history", userId: Number(id) }));
  }, [dispatch, id]);

  const handleClickUserPartnerID = useCallback(() => {
    dispatch(detailBasicInfoActions.resetFilterUserPartnerHistory());
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/user-partner-history",
        propsState: { userId: Number(id) },
      }),
    );
  }, [dispatch, id]);

  const handleOpenHistory = useCallback(
    (type: "stamina" | "hp") => {
      dispatch(
        userActions.setStaminaHpHistoryFilter({
          type,
          userId: Number(id),
        }),
      );
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/stamina-hp-history",
        }),
      );
    },
    [dispatch, id],
  );

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      dispatch(getBasicInfoMemberDetail({ id })),
      dispatch(
        userAsyncActions.getNFTHistory({
          page: 1,
          take: 5,
          collection: "all",
          userId: Number(id),
        }),
      ),
      dispatch(getNFTTransactionHistory({ page: 1, take: 5, userId: id })),
      dispatch(getSaleInformation({ page: 1, take: 5, userId: id })),
      dispatch(
        swapRequestAsyncActions.fetchSwapRequestList({
          page: 1,
          take: 5,
          userId: Number(id),
        }),
      ),
      dispatch(
        userActivityAsyncActions.fetchUserActivityTrackingList({
          page: 1,
          take: 5,
          userId: Number(id),
        }),
      ),
      dispatch(userActivityAsyncActions.fetchUserActivityTrackingTotalAmount(Number(id))),
      dispatch(
        userAsyncActions.getWalletTransactionHistory({
          page: 1,
          take: 5,
          userId: Number(id),
          type: "wallet",
        }),
      ),
      dispatch(userAsyncActions.getQAByUserId({ page: 1, take: 5, id: Number(id) })),
      dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation()),
      dispatch(
        memberSanctionsAsyncActions.getMemberSanctionsInfo({
          page: 1,
          take: 5,
          userId: Number(id),
        }),
      ),
    ]).then(() => setLoading(false));
  }, [dispatch, id, email]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_1fr] h-full pb-7 px-9 mt-3">
      <div className="flex text-[28px] leading-10 font-bold text-[#171717]/90 h-[80px] items-center">
        Admin {">"} User Management {">"} Member list {">"} Member Details
      </div>
      <div className="relative h-full flex flex-col border-t">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">User List</p>
        {loading ? (
          <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
            <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
          </div>
        ) : (
          <div className="flex flex-col w-full gap-5 mt-3">
            <div className="flex flex-col w-full">
              <p className="font-bold text-[#171717]/90 w-full text-[17px] pl-[15px]">
                Basic Information
              </p>
              <div className=" grid-rows-[60px_60px_60px_60px] w-full border-2 text-[#171717]">
                <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr]">
                  <div className="border-r self-center text-center leading-[60px] text-[#171717]/50 font-semibold">
                    User Number / ID
                  </div>
                  <div className="flex flex-col items-center justify-center">
                    <>{memberDetail?.id} /</>
                    <div className="w-full flex items-center justify-center gap-2 px-3">
                      {memberDetail.social && (
                        <div
                          className={classNames(
                            listLoginSNS.find((item) => item.type === memberDetail.social?.type)
                              ?.class,
                            "-mt-1",
                          )}
                        >
                          {
                            listLoginSNS.find((item) => item.type === memberDetail.social?.type)
                              ?.icon
                          }
                        </div>
                      )}
                      <Tooltip
                        message={
                          (memberDetail?.email as string) ||
                          (memberDetail.social?.socialId as string)
                        }
                        position="left"
                        containerClassName={classNames(memberDetail.social && "w-[80%]")}
                      >
                        <span
                          className={classNames(
                            "text-sky-600 underline whitespace-nowrap overflow-hidden text-ellipsis w-[9vw] inline-block max-w-full",
                            memberDetail.social && "!max-w-[100%]",
                          )}
                        >
                          {(memberDetail?.email as string) ||
                            (memberDetail.social?.socialId as string)}
                        </span>
                      </Tooltip>
                    </div>
                  </div>
                  <div className="border-x self-center text-center leading-[60px] text-[#171717]/50 font-semibold">
                    RelationUuID
                  </div>
                  <div className="self-center text-center">
                    {memberDetail?.userToomics?.relationUuid || "-"}
                  </div>
                  <div className="border-x self-center text-center leading-[60px] text-[#171717]/50 font-semibold">
                    User Partner ID
                  </div>
                  <div
                    className="self-center text-center cursor-pointer"
                    onClick={handleClickUserPartnerID}
                  >
                    {memberDetail?.userToomics?.userToomicsId
                      ? `${memberDetail?.userToomics?.userToomicsId} (Toomics)`
                      : "-"}
                  </div>
                </div>
                <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr] border-t">
                  <div className="border-x self-center text-center leading-[60px] text-[#171717]/50 font-semibold">
                    REF
                  </div>
                  <div className="self-center text-center">
                    {memberDetail?.publisherId || "home"}
                  </div>
                  <div className="border-x self-center text-center leading-[60px] text-[#171717]/50 font-semibold">
                    # of Log-in
                  </div>
                  <div
                    className="self-center text-center cursor-pointer"
                    onClick={handleClickLoginCount}
                  >
                    {memberDetail?.countLoginByUser}
                  </div>
                  <div className="border-x self-center text-center leading-[60px] text-[#171717]/50 font-semibold">
                    Crypto Wallet
                  </div>
                  <div className="self-center text-center">
                    {memberDetail?.walletNewest?.address ? (
                      <>
                        {`${memberDetail?.walletNewest?.walletType} (`}
                        <a
                          className="text-sky-600 underline cursor-pointer"
                          rel="noreferrer"
                          target="_blank"
                          href={`${process.env.NEXT_PUBLIC_BSC_MAINNET_SCAN}${memberDetail?.walletNewest?.address}`}
                        >
                          {shortenAddress(memberDetail?.walletNewest?.address) || ""}
                        </a>
                        {")"}
                      </>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr] border-t">
                  <div className="border-r self-center text-center leading-[60px] text-[#171717]/50 font-semibold">
                    User Sign-up Date
                  </div>
                  <div className="self-center text-center">
                    {moment(String(memberDetail?.createdAt)).format("YYYY-MM-DD HH:mm:ss") || "-"}
                  </div>
                  <div className="border-x self-center text-center leading-[60px] text-[#171717]/50 font-semibold">
                    IP used for sign-up
                  </div>
                  <div className="self-center text-center">{memberDetail?.ipSignup || "-"}</div>
                  <div className="border-x self-center text-center leading-[60px] text-[#171717]/50 font-semibold">
                    Wallet Integration Time
                  </div>
                  <div
                    className="self-center text-center cursor-pointer"
                    onClick={handleClickWalletIntegrationTime}
                  >
                    {memberDetail?.walletNewest?.createdAt
                      ? moment(String(memberDetail?.walletNewest?.createdAt)).format(
                          "YYYY-MM-DD HH:mm:ss",
                        )
                      : "-"}
                  </div>
                </div>
                <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr] border-t">
                  <div className="border-r self-center text-center leading-[60px] text-[#171717]/50 font-semibold">
                    Recent Log-in
                  </div>
                  <div className="self-center text-center">
                    {moment(String(memberDetail?.lastestLogin)).format("YYYY-MM-DD HH:mm:ss") ||
                      "-"}
                  </div>
                  <div className="border-x self-center text-center leading-[60px] text-[#171717]/50 font-semibold">
                    Recent Log-in IP
                  </div>
                  <div className="self-center text-center">
                    {memberDetail?.ipLastestLogin || "-"}
                  </div>
                  <div className="border-x self-center text-center leading-[60px] text-[#171717]/50 font-semibold">
                    Delete Account Date
                  </div>
                  <div className="self-center text-center">
                    {memberDetail?.deletedAt
                      ? moment(String(memberDetail?.deletedAt)).format("YYYY-MM-DD HH:mm:ss")
                      : "-"}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col w-full">
              <p className="font-bold text-[#171717]/90 w-full text-[17px] pl-[15px]">
                Asset Status
              </p>
              <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr] w-full border-2 text-[#171717]">
                <div className="border-r self-center text-center text-[#171717]/50 font-semibold">
                  FLKZ
                </div>
                <div className="border-r self-center text-center">
                  {formatIntBalance(memberDetail.GTAvailable, 4)}
                </div>
                <div className="border-r self-center text-center text-[#171717]/50 font-semibold">
                  EP
                </div>
                <div className="border-r self-center text-center">
                  {formatIntBalance(memberDetail.RTAvailable, 4)}
                </div>
                <div className="border-r self-center text-center text-[#171717]/50 font-semibold">
                  NFT
                </div>
                <div className="border-r self-center text-center">
                  {memberDetail.countNftByUser}
                </div>
                <div className="border-r self-center text-center text-[#171717]/50 font-semibold">
                  Stamina
                </div>
                <div
                  onClick={() => handleOpenHistory("stamina")}
                  className="border-r self-center text-center cursor-pointer"
                >
                  {memberDetail.stamina}%
                </div>
                <div className="border-r self-center text-center text-[#171717]/50 font-semibold">
                  HP
                </div>
                <div
                  onClick={() => handleOpenHistory("hp")}
                  className="self-center text-center cursor-pointer"
                >
                  {memberDetail.hp}%
                </div>
              </div>
            </div>
            <div className="flex flex-col w-full">
              <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
                NFT History | Total Characters:{" "}
                {nftHistoryFilter.totalNftTypesByUser.totalCharacters} / Equipment:{" "}
                {nftHistoryFilter.totalNftTypesByUser.totalEquipment} / Badges:{" "}
                {nftHistoryFilter.totalNftTypesByUser.totalBadge}{" "}
                <span>
                  <Button
                    className="btn btn-primary btn-md"
                    onClick={() => handleClickView("nftHistory")}
                  >
                    View+
                  </Button>
                </span>
              </p>
              <div className="w-full mt-[5px]">
                <Table
                  columns={columnNFTHistory}
                  data={nftHistory}
                  isNeedMargin={false}
                  showPagination={false}
                  displayIndexNumber={false}
                  customBodyTable="text-[15px]"
                />
              </div>
            </div>
            <div className="flex flex-col w-full">
              <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
                NFT Transaction History | Total Transactions: {nftTransHistory.total} / Purchases:{" "}
                {nftTransHistory.purchaseCount} / Sold: {nftTransHistory.soldCount}{" "}
                <span>
                  <Button
                    className="btn btn-primary btn-md"
                    onClick={() => handleClickView("nftTransHistory")}
                  >
                    View+
                  </Button>
                </span>
              </p>
              <div className="w-full mt-[5px]">
                <Table
                  columns={columnNFTTransOrSalesHistory}
                  data={nftTransHistory.data}
                  isNeedMargin={false}
                  showPagination={false}
                  displayIndexNumber={false}
                  customBodyTable="text-[15px]"
                />
              </div>
            </div>
            <div className="flex flex-col w-full">
              <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
                NFT Sales Information | Total Transactions: {saleInformation.total} / On Sale:{" "}
                {saleInformation.listingCount} / Offer Sent:
                {saleInformation.offerSentCount} / Offer Receive:{" "}
                {saleInformation.offerReceivedCount}{" "}
                <span>
                  <Button
                    className="btn btn-primary btn-md"
                    onClick={() => handleClickView("saleInformation")}
                  >
                    View+
                  </Button>
                </span>
              </p>
              <div className="w-full mt-[5px]">
                <Table
                  columns={columnNFTTransOrSalesHistory}
                  data={saleInformation.data}
                  isNeedMargin={false}
                  showPagination={false}
                  displayIndexNumber={false}
                  customBodyTable="text-[15px]"
                />
              </div>
            </div>
            <div className="flex flex-col w-full">
              <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
                Token List | Total: Earned{" "}
                {formatIntBalance(Number(totalAmount.spendingAndEarning.RTEarning), 4)} EP / Spent{" "}
                {formatIntBalance(Number(totalAmount.spendingAndEarning.GTSpending), 4)} FLKZ,{" "}
                {formatIntBalance(Number(totalAmount.spendingAndEarning.RTSpending), 4)} EP{" "}
                <span>
                  <Button
                    className="btn btn-primary btn-md"
                    onClick={() => handleClickView("tokenList")}
                  >
                    View+
                  </Button>
                </span>
              </p>
              <div className="w-full mt-[5px]">
                <Table
                  columns={columnTokenList}
                  data={tokenList.data}
                  isNeedMargin={false}
                  showPagination={false}
                  displayIndexNumber={false}
                  customBodyTable="text-[15px]"
                />
              </div>
            </div>
            <div className="flex flex-col w-full">
              <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
                Token Swap{" "}
                <span>
                  <Button
                    className="btn btn-primary btn-md"
                    onClick={() => handleClickView("tokenSwap")}
                  >
                    View+
                  </Button>
                </span>
              </p>
              <div className="w-full mt-[5px]">
                <Table
                  columns={columnTokenSwap}
                  data={tokenSwap.data}
                  isNeedMargin={false}
                  showPagination={false}
                  displayIndexNumber={false}
                  customBodyTable="text-[15px]"
                />
              </div>
            </div>
            <div className="flex flex-col w-full">
              <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
                ENE Wallet Transaction History | Total: xx FLKZ / xx EP / xx NFT{" "}
                <span>
                  <Button
                    className="btn btn-primary btn-md"
                    onClick={() => handleClickView("walletTransactionHistory")}
                  >
                    View+
                  </Button>
                </span>
              </p>
              <div className="w-full mt-[5px]">
                <Table
                  columns={columnWalletTransHistory}
                  data={walletTransactionHistory.data}
                  isNeedMargin={false}
                  showPagination={false}
                  displayIndexNumber={false}
                  customBodyTable="text-[15px]"
                />
              </div>
            </div>
            <div className="flex flex-col w-full">
              <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
                Inquiry History{" "}
                <span>
                  <Button
                    className="btn btn-primary btn-md"
                    onClick={() => handleClickView("inquiryHistory")}
                  >
                    View+
                  </Button>
                </span>
              </p>
              <div className="w-full mt-[5px]">
                <Table
                  columns={columnInquiryHistory}
                  data={inquiryHistory.data}
                  isNeedMargin={false}
                  showPagination={false}
                  displayIndexNumber={false}
                  customBodyTable="text-[15px]"
                />
              </div>
            </div>
            <div className="flex flex-col w-full">
              <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
                Member Sanctions{" "}
                <span>
                  <Button
                    className="btn btn-primary btn-md"
                    onClick={() => handleClickView("memberSanctions")}
                  >
                    View+
                  </Button>
                </span>
              </p>
              <div className="w-full mt-[5px]">
                <Table
                  columns={columnMemberSanctionsInfo}
                  data={memberSanctionsInfo}
                  isNeedMargin={false}
                  showPagination={false}
                  displayIndexNumber={false}
                  customBodyTable="text-[15px]"
                />
              </div>
            </div>
          </div>
        )}
        <div className="absolute right-1 top-1 flex flex-row gap-5">
          {!memberDetail.social && (
            <Button
              className="p-3 btn btn-primary btn-md"
              onClick={handleClickPopupChangePassword}
              disabled={memberDetail && !!memberDetail.deletedAt}
            >
              Change Password
            </Button>
          )}
          <Button
            className="p-3 btn btn-primary btn-md"
            onClick={handleClickPopupMemberSanctions}
            disabled={memberDetail && !!memberDetail.deletedAt}
          >
            Member Sanctions
          </Button>
          <Button
            className="p-3 btn btn-primary btn-md"
            onClick={handleClickPopupDistribute}
            disabled={memberDetail && !!memberDetail.deletedAt}
          >
            Distribute NFT
          </Button>
          <Button
            className="p-3 btn btn-primary btn-md"
            onClick={handleClickPopupRequest}
            disabled={memberDetail && !!memberDetail.deletedAt}
          >
            Admin Request
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MemberDetails;
