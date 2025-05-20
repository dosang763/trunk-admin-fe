import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import TMG_TOKEN_ABI from "../abi/TMGToken";
import { DECENTRALIZE_ID } from "../config/decentralize";
import { ChainId } from "../constants/chains";
import { TMG_ADDRESS, TOOMICS_ADDRESS } from "../constants/contractAddress";
import { NETWORK_DETAILS } from "../constants/networks";
import { IMenu } from "../features/admin/menuManagementSlice";
import claimAPI from "../features/claim/claimAPI";
import {
  TAsset,
  TClaimHeaderTabs,
  TClaimRequestData,
  claimRequestsActions,
  claimRequestsAsyncActions,
} from "../features/claim/claimSlice";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { getInternalContract } from "../functions/contract";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import {
  convertWithdrawStatus,
  formatBalance,
  formatIntBalance,
  shortenString,
} from "../utils/format";
import { removeEmptyElementFromObj } from "../utils/utils";
import { findFirstTab } from "../utils/validate";
import NotAllowAccess from "./NotAllowAccess";
import { Button } from "./bases/Button";
import Tooltip from "./bases/Tooltip";
import SystemHeader from "./commons/PageHeader";
import SearchBar from "./commons/SearchBar";
import Table, { IColumn } from "./commons/Table";
import LoadingFullScreen from "./LoadingFullScreen";
import { listLoginSNS } from "../constants/social";

export const tabClaimOptions = [
  {
    label: "Pending Requests",
    value: "0",
  },
  {
    label: "History",
    value: "1",
  },
];

const searchField = [
  {
    label: "Email address",
    key: "email",
  },
];

const networkOptions =
  process.env.NEXT_PUBLIC_NETWORK === "TESTNET"
    ? [
        NETWORK_DETAILS[ChainId.GÖRLI],
        NETWORK_DETAILS[ChainId.BSC_TESTNET],
        NETWORK_DETAILS[ChainId.MATIC_TESTNET],
      ]
    : [
        NETWORK_DETAILS[ChainId.MAINNET],
        NETWORK_DETAILS[ChainId.BSC],
        NETWORK_DETAILS[ChainId.MATIC],
      ];

const ClaimRequestsComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { filters, headerTab, historyList, requestsList } = useAppSelector((state) => state.claim);
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);

  const [network, setNetwork] = useState(ChainId.GÖRLI);
  const [balanceOf, setBalanceOf] = useState<string>("0");
  const [isLoading, setIsLoading] = useState(false);
  const [bAllowAdminAccess, setAllowAdminAccess] = useState<boolean>(true);

  const handleClickChangeHeaderTab = useCallback(
    (tab: string) => {
      if (tab === headerTab) return;
      dispatch(claimRequestsActions.changeHeaderTab({ tab: tab as TClaimHeaderTabs }));
    },
    [dispatch, headerTab],
  );

  const handleClickApproveRequestBtn = useCallback(
    (request?: TClaimRequestData) => {
      if (!request) return;
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm-approve-claim-request",
          propsState: {
            ...request,
          },
        }),
      );
    },
    [dispatch],
  );

  const handleClickRejectRequestBtn = useCallback(
    (request?: TClaimRequestData) => {
      if (!request) return;
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm-reject-claim-request",
          propsState: {
            ...request,
          },
        }),
      );
    },
    [dispatch],
  );

  const handleClickEmail = useCallback(
    (email: string, userId: number | string) => {
      if (!email || !userId) return;
      router.push(
        `/user-management/member-list/member-details?email=${encodeURIComponent(
          String(email),
        )}&id=${userId}`,
      );
    },
    [router],
  );

  const renderLastColumnTable = useCallback((): IColumn<TClaimRequestData> => {
    switch (headerTab) {
      case "0":
        return {
          title: "",
          width: "220px",
          render: (_text, item) => {
            return (
              <div className={classNames("flex flex-row justify-between gap-1")}>
                <Button
                  className="btn btn-primary py-[10px] w-[88px] rounded-lg"
                  onClick={() => handleClickApproveRequestBtn(item)}
                >
                  Approve
                </Button>
                <Button
                  className="btn btn-secondary py-[8px] w-[88px] rounded-lg"
                  onClick={() => handleClickRejectRequestBtn(item)}
                >
                  Reject
                </Button>
              </div>
            );
          },
        };

      case "1":
        return {
          title: "Status",
          dataIndex: "status",
          render: (text) => {
            return (
              <div
                className={classNames(
                  "w-20 rounded-lg text-sm py-1 text-center",
                  text === "1" || text === "3"
                    ? "text-[#27AE60]/90 bg-[#27AE60]/10"
                    : "text-[#DC413A]/90 bg-[#DC413A]/10",
                )}
              >
                {convertWithdrawStatus(String(text))}
              </div>
            );
          },
        };

      default:
        return {
          title: "",
        };
    }
  }, [headerTab, handleClickApproveRequestBtn, handleClickRejectRequestBtn]);

  const columns: IColumn<TClaimRequestData>[] = [
    {
      title: "Time",
      dataIndex: "time",
      sortable: false,
      render: (text) => (
        <div className="white">{moment(text as string).format("YYYY-MM-DD HH:mm:ss")}</div>
      ),
      width: "25%",
    },
    {
      title: "Email address",
      dataIndex: "user",
      sortable: false,
      render: (user: any) => {
        if (!user) return "-";
        return (
          <div className="flex flex-row items-center gap-2">
            <div className="w-[27px] h-[27px]">
              {user?.social && (
                <div className={listLoginSNS.find((ele) => ele.type === user?.social?.type)?.class}>
                  {listLoginSNS.find((ele) => ele.type === user?.social?.type)?.icon}
                </div>
              )}
            </div>
            <Tooltip
              message={(user?.email as string) || (user?.social?.socialId as string)}
              position="left"
            >
              <div
                className={classNames({
                  "cursor-pointer": true,
                  "text-red-600": user?.userSanctions?.status === "banned",
                })}
                onClick={() => handleClickEmail(user?.email || user?.social?.socialId, user?.id)}
              >
                {shortenString(
                  (user?.email as string) || (user?.social?.socialId as string),
                  user?.email ? 20 : 18,
                )}
              </div>
            </Tooltip>
          </div>
        );
      },
      width: "30%",
    },
    {
      title: "Asset",
      dataIndex: "asset",
      sortable: false,
      render: (text) => {
        const { amount, tokenType, nfts } = text as TAsset;
        return (
          <Tooltip
            message={!nfts.type ? `${amount} ${tokenType}` : nfts.value}
            className="whitespace-nowrap"
          >
            <div className="whitespace-nowrap">
              {!nfts.type ? `${amount} ${tokenType}` : nfts.type}
            </div>
          </Tooltip>
        );
      },
      width: "10%",
    },
    {
      title: "Network",
      dataIndex: "chainId",
      width: "15%",
      render: (text) => (text ? NETWORK_DETAILS[Number(text)]?.name : "-"),
    },
    renderLastColumnTable(),
  ];

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        claimRequestsActions.handleChangeFilter({
          ...filters,
          page,
        }),
      );
    },
    [dispatch, filters],
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(
        claimRequestsActions.handleChangeFilter({
          ...filters,
          page,
          take: size,
        }),
      );
    },
    [filters, dispatch],
  );

  const handleSubmitQuery = useCallback(
    (keyword: string) => {
      dispatch(
        claimRequestsActions.handleChangeFilter({
          ...filters,
          email: keyword,
          page: 1,
        }),
      );
    },
    [dispatch, filters],
  );

  const fetchSuggestList = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    async (email: string, _page = 1, _take?: number) => {
      try {
        if (!headerTab) return null;
        const res = await claimAPI.getSuggestListRequest({
          keyword: email,
          status: headerTab,
        });
        return {
          total: 0,
          data: res.data.map((item) => {
            return {
              email: item,
            };
          }),
        };
        // const { data } = res.data;
      } catch (error) {
        return null;
      }
    },
    [headerTab],
  );

  const handleChangeNetwork = useCallback((value: string | number) => {
    setNetwork(+value);
  }, []);

  // const getBalance = useCallback(async () => {
  //     setIsLoading(true);
  //     const contract = getInternalContract(TMG_ADDRESS[network], TMG_TOKEN_ABI, network);
  //     if (contract) {
  //         try {
  //             const balanceSGT = await contract.balanceOf(TOOMICS_ADDRESS[network]);
  //             setBalanceOf(formatIntBalance(formatBalance(balanceSGT)));
  //         } catch (error) {
  // dispatch(
  //     toastMessageActions.addToastMessage({
  //         title: "Error!",
  //         description: "Something went wrong.",
  //         type: "danger",
  //     })
  // );
  //         }
  //         setIsLoading(false);
  //     }
  // }, [network, dispatch]);

  useEffect(() => {
    const args = removeEmptyElementFromObj({
      page: filters.page,
      take: filters.take,
      status: headerTab,
      email: filters.email,
    });

    delete args.total;
    dispatch(claimRequestsAsyncActions.fetchClaimRequestList(args));
  }, [headerTab, dispatch, filters.page, filters.take, filters.email]);

  // useEffect(() => {
  //     getBalance();
  // }, [network]);

  useEffect(() => {
    let data: IMenu | undefined;
    if (!menuAllowAdminAccess.length) return;
    switch (headerTab) {
      case "0":
        data = menuAllowAdminAccess.find(
          (item) => item.id === DECENTRALIZE_ID.CLAIM_PENDING_REQUEST,
        );
        break;
      case "1":
        data = menuAllowAdminAccess.find((item) => item.id === DECENTRALIZE_ID.CLAIM_HISTORY);
        break;
      default:
        setAllowAdminAccess(true);
        return;
    }
    if (!data) setAllowAdminAccess(false);
    else setAllowAdminAccess(true);
  }, [headerTab, menuAllowAdminAccess]);

  useEffect(() => {
    if (!menuAllowAdminAccess.length) return;
    dispatch(
      claimRequestsActions.changeHeaderTab({
        tab: findFirstTab("claim", menuAllowAdminAccess),
      }),
    );
  }, [dispatch, menuAllowAdminAccess]);

  return (
    <div className="grid grid-cols-none grid-rows-[120px_1fr] h-full pb-7">
      <>
        {headerTab && (
          <SystemHeader
            tab={headerTab}
            onSetTab={handleClickChangeHeaderTab}
            tabOptions={tabClaimOptions}
            pageTitle="Claim Requests"
            additionalHeaderComponent={
              <div className="flex gap-[10px] items-center">
                {/* <div className="flex gap-[10px] whitespace-nowrap">
                            Current Withdraw Pool:
                            <div>
                                {isLoading ? (
                                    <LoadingIcon className="!w-[20px] !h-[20px] fill-icon-dark animate-spin" />
                                ) : (
                                    <div className="font-bold">{balanceOf}</div>
                                )}
                            </div>{" "}
                            FLKZ
                        </div>
                        <SelectBox
                            options={networkOptions}
                            defaultValue={network}
                            customClassName="lg:min-w-[180px] min-w-[130px] border-[2px] border-[#0000001A] dark:bg-[#393939] dark:border-[#393939]"
                            onChange={handleChangeNetwork}
                        /> */}
                <SearchBar
                  handleSubmitQuery={handleSubmitQuery}
                  callbackApi={fetchSuggestList}
                  placeHolder="Search users by email"
                  textNoResult="No users found"
                  textSearchAll="Press Enter to search all users"
                  filterField={searchField}
                />
              </div>
            }
          />
        )}

        {(() => {
          if (menuAllowAdminAccess.length === 0) {
            return <LoadingFullScreen />;
          } else if (menuAllowAdminAccess.length > 0 && bAllowAdminAccess) {
            return (
              <div className="px-9">
                <Table
                  columns={columns}
                  data={headerTab === "0" ? requestsList : historyList}
                  textNoDataSearch="No users found for this search"
                  handleChangePage={handleChangePage}
                  isQuery={!!filters.email}
                  filter={{
                    ...filters,
                    size: filters.take,
                  }}
                  handleChangeItemPerPage={handleChangeItemPerPage}
                  isDisplayHeaderCenter={true}
                  customDisplayData="flex flex-row items-center justify-center"
                />
              </div>
            );
          } else if (menuAllowAdminAccess.length > 0 && bAllowAdminAccess) {
            return <NotAllowAccess />;
          }
        })()}
      </>
    </div>
  );
};

export default ClaimRequestsComponent;
