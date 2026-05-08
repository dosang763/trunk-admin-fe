import BigNumber from "bignumber.js";
import moment from "moment";
import { useCallback, useEffect, useMemo } from "react";
import { SUPPORTED_NETWORKS } from "../constants/networks";
import userActivityTrackingApi, {
  TTypeActivity,
} from "../features/activityTracking/userTrackingApi";
import {
  TUserActivityFilters,
  TUserActivityTrackingData,
  TUserWalletActivity,
  TX_HISTORY_TYPE,
  userActivityAsyncActions,
  userActivityTracingActions,
  WITHDRAW_STATUS,
} from "../features/activityTracking/userTrackingSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import useDebounce from "../hooks/useDebounce";
import { formatIntBalance, shortenString } from "../utils/format";
import { getActionName, getAssetField, getFromSubType } from "../utils/userActivityTrackingUtils";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Input } from "./bases/Input";
import Tooltip from "./bases/Tooltip";
import SystemHeader from "./commons/PageHeader";
import SearchBar from "./commons/SearchBar";
import Table, { IColumn } from "./commons/Table";
import { listLoginSNS } from "../constants/social";
import classNames from "classnames";
import { useRouter } from "next/router";

const tabOptions = [
  {
    label: "Earning",
    value: "earning",
  },
  {
    label: "Spending",
    value: "spending",
  },
  {
    label: "Wallet",
    value: "wallet",
  },
];

const searchField = [
  {
    label: "Email address",
    key: "email",
  },
];

export type TDatePicker = {
  minValue: number;
  minDate: string;
  maxValue: number;
  maxDate: string;
};

interface IColumnTableData extends Omit<TUserActivityTrackingData, "type">, TUserWalletActivity { }

const UserActivityTrackingComponent = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { filters, headerTab, earningList, spendingList, walletList } = useAppSelector(
    (state) => state.activityTracking
  );

  const handleClickEmail = useCallback(
    (email: string, userId: number | string) => {
      if (!email || !userId) return;
      router.push(
        `/user-management/member-list/member-details?email=${encodeURIComponent(
          String(email)
        )}&id=${userId}`
      );
    },
    [router]
  );

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: moment(filters.to).valueOf(),
      maxDate: moment(filters.to).format("YYYY-MM-DD"),
    };
  }, [filters]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(filters.from).valueOf(),
      minDate: moment(filters.from).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [filters]);

  const handleClickChangeHeaderTab = useCallback(
    (tab: string) => {
      if (tab === headerTab) return;
      dispatch(userActivityTracingActions.changeHeaderTab({ tab: tab as TTypeActivity }));
    },
    [dispatch, headerTab]
  );

  const getTokenAmount = useCallback(
    (item?: TUserActivityTrackingData): { shorten: string; full: string } => {
      if (!item)
        return {
          shorten: "-",
          full: "-",
        };
      switch (item.type) {
        case "spending": {
          const amountGT = formatIntBalance(item.GTSpending);
          const amounSRT = formatIntBalance(item.RTSpending);
          return {
            shorten: `${new BigNumber(amountGT).isZero() ? "" : `${shortenString(amountGT, 10)} FLKZ`
              } ${!new BigNumber(amountGT).isZero() && !new BigNumber(amounSRT).isZero() ? "&" : ""
              } ${new BigNumber(amounSRT).isZero() ? "" : `${shortenString(amounSRT, 10)} EP`}`,
            full: `${new BigNumber(amountGT).isZero() ? "" : `${amountGT} FLKZ`} ${!new BigNumber(amountGT).isZero() && !new BigNumber(amounSRT).isZero() ? "&" : ""
              } ${new BigNumber(amounSRT).isZero() ? "" : `${amounSRT} EP`}`,
          };
        }
        case "earning": {
          const amount = new BigNumber(item.RTEarning).isZero() ? item.GTEarning : item.RTEarning;
          const token = new BigNumber(item.RTEarning).isZero() ? "FLKZ" : "EP";
          return {
            shorten: `${shortenString(formatIntBalance(amount), 10)} ${token}`,
            full: `${formatIntBalance(amount)} ${token}`,
          };
        }

        default:
          return {
            shorten: "-",
            full: "-",
          };
      }
    },
    []
  );

  const getStatusField = useCallback((record?: TUserWalletActivity): React.ReactNode => {
    if (!record) return;
    if (record.tx)
      return (
        <a
          href={`${SUPPORTED_NETWORKS[record.chain_id || 5]?.blockExplorerUrls?.[0]}/tx/${record.tx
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

  const columns = useMemo((): IColumn<IColumnTableData>[] => {
    switch (headerTab) {
      case "earning":
        return [
          {
            title: "Time",
            dataIndex: "date",
            sortable: false,
            render: (text) => (
              <div className="white">{moment(text as string).format("YYYY-MM-DD HH:mm:ss")}</div>
            ),
          },
          {
            title: "User",
            dataIndex: "user",
            sortable: false,
            render: (user: any) => {
              if (!user) return "-";
              return (
                <div className="flex flex-row items-center gap-2">
                  <div className="w-[27px] h-[27px]">
                    {user.social && (
                      <div
                        className={
                          listLoginSNS.find((ele) => ele.type === user.social?.type)?.class
                        }
                      >
                        {listLoginSNS.find((ele) => ele.type === user.social?.type)?.icon}
                      </div>
                    )}
                  </div>
                  <Tooltip
                    message={(user.email as string) || (user?.social?.socialId as string)}
                    position="left"
                  >
                    <div
                      className={classNames({
                        "cursor-pointer": true,
                        "text-red-600": user?.userSanctions?.status === "banned",
                      })}
                      onClick={() =>
                        handleClickEmail(user?.email || user?.social?.socialId, user?.id)
                      }
                    >
                      {shortenString(
                        (user.email as string) || (user?.social?.socialId as string),
                        user.email ? 20 : 18
                      )}
                    </div>
                  </Tooltip>
                </div>
              );
            },
          },
          {
            title: "Partner",
            render: (_, item) =>
              getFromSubType(item as unknown as TUserActivityTrackingData).partner,
          },
          {
            title: "Action",
            dataIndex: "subType",
            sortable: false,
            render: (_, item) =>
              getFromSubType(item as unknown as TUserActivityTrackingData).action,
          },
          {
            title: "Toon Code",
            dataIndex: "toonCode" as any,
            sortable: false,
            render: (_, item) =>
              getFromSubType(item as unknown as TUserActivityTrackingData).toonCode,
          },
          {
            title: "Episode Code",
            dataIndex: "episodeCode" as any,
            sortable: false,
            render: (_, item) =>
              getFromSubType(item as unknown as TUserActivityTrackingData).episodeCode,
          },
          {
            title: "Asset",
            dataIndex: "asset",
            sortable: false,
            render: (text, item) =>
              getFromSubType(item as unknown as TUserActivityTrackingData).asset,
          },
          {
            title: "Reading time",
            dataIndex: "describe",
            render: (describe) =>
              (describe as { readingTime: number })?.readingTime
                ? `${formatIntBalance((describe as { readingTime: number }).readingTime / 60, 2)} ${(describe as { readingTime: number }).readingTime / 60 === 1
                  ? "minute"
                  : "minutes"
                }`
                : "-",
          },
          {
            title: "Reward earned",
            dataIndex: "describe",
            render: (describe, item) => {
              return (
                <Tooltip
                  message={getTokenAmount(item as unknown as TUserActivityTrackingData).full}
                  className="whitespace-nowrap"
                >
                  <div className="whitespace-nowrap">
                    {getTokenAmount(item as unknown as TUserActivityTrackingData).shorten}
                  </div>
                </Tooltip>
              );
            },
          },
        ];

      case "spending":
        return [
          {
            title: "Time",
            dataIndex: "date",
            sortable: false,
            render: (text) => (
              <div className="white">{moment(text as string).format("YYYY-MM-DD HH:mm:ss")}</div>
            ),
          },
          {
            title: "User",
            dataIndex: "user",
            sortable: false,
            render: (user: any) => {
              if (!user) return "-";
              return (
                <div className="flex flex-row items-center gap-2">
                  <div className="w-[27px] h-[27px]">
                    {user.social && (
                      <div
                        className={
                          listLoginSNS.find((ele) => ele.type === user.social?.type)?.class
                        }
                      >
                        {listLoginSNS.find((ele) => ele.type === user.social?.type)?.icon}
                      </div>
                    )}
                  </div>
                  <Tooltip
                    message={(user.email as string) || (user?.social?.socialId as string)}
                    position="left"
                  >
                    <div
                      className={classNames({
                        "cursor-pointer": true,
                        "text-red-600": user?.userSanctions?.status === "banned",
                      })}
                      onClick={() =>
                        handleClickEmail(user?.email || user?.social?.socialId, user?.id)
                      }
                    >
                      {shortenString(
                        (user.email as string) || (user?.social?.socialId as string),
                        user.email ? 20 : 18
                      )}
                    </div>
                  </Tooltip>
                </div>
              );
            },
          },
          {
            title: "Action",
            dataIndex: "subType",
            sortable: false,
            render: (_, item) =>
              getFromSubType(item as unknown as TUserActivityTrackingData).action,
          },
          {
            title: "Amount",
            dataIndex: "asset",
            sortable: false,
            render: (describe, item) => {
              return (
                <Tooltip
                  message={getTokenAmount(item as unknown as TUserActivityTrackingData).full}
                  className="whitespace-nowrap"
                >
                  <div className="whitespace-nowrap">
                    {getTokenAmount(item as unknown as TUserActivityTrackingData).shorten}
                  </div>
                </Tooltip>
              );
            },
          },
        ];

      case "wallet":
        return [
          {
            title: "Time",
            dataIndex: "created_at",
            sortable: false,
            render: (text) => (
              <div className="white">{moment(text as string).format("YYYY-MM-DD HH:mm:ss")}</div>
            ),
          },
          {
            title: "User",
            dataIndex: "email",
            sortable: false,
            render: (email, item) => {
              if (!email && !item?.social_id) return "-";
              return (
                <div className="flex flex-row items-center gap-2">
                  <div className="w-[27px] h-[27px]">
                    {item?.social_id && (
                      <div
                        className={
                          listLoginSNS.find((ele) => ele.type === item?.social_type)?.class
                        }
                      >
                        {listLoginSNS.find((ele) => ele.type === item?.social_type)?.icon}
                      </div>
                    )}
                  </div>
                  <Tooltip
                    message={(email as string) || (item?.social_id as string)}
                    position="left"
                  >
                    <div
                      className={classNames({
                        "cursor-pointer": true,
                      })}
                      onClick={() =>
                        handleClickEmail(
                          (email as string) || (item?.social_id as string),
                          item?.user_id || ""
                        )
                      }
                    >
                      {shortenString(
                        (email as string) || (item?.social_id as string),
                        email ? 20 : 18
                      )}
                    </div>
                  </Tooltip>
                </div>
              );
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
            dataIndex: "asset",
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
            render: (text) => (text ? SUPPORTED_NETWORKS[Number(text)]?.chainName : "-"),
          },
          {
            title: "Note",
            dataIndex: "tx",
            render: (text, item) => getStatusField(item as TUserWalletActivity),
          },
        ];

      default:
        return [];
    }
  }, [getStatusField, getTokenAmount, headerTab]);

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        userActivityTracingActions.handleChangeFilter({
          ...filters,
          page,
        })
      );
    },
    [dispatch, filters]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(
        userActivityTracingActions.handleChangeFilter({
          ...filters,
          page,
          limit: size,
        })
      );
    },
    [filters, dispatch]
  );

  const handleSubmitQuery = useCallback(
    (keyword: string) => {
      dispatch(
        userActivityTracingActions.handleChangeFilter({
          ...filters,
          email: keyword,
          page: 1,
        })
      );
    },
    [dispatch, filters]
  );

  const handleChangeDate = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, key: keyof TUserActivityFilters) => {
      dispatch(
        userActivityTracingActions.handleChangeFilter({
          ...filters,
          [key]: e.target.value,
        })
      );
    },
    [dispatch, filters]
  );

  const handleBlurDate = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement>,
      key: keyof TUserActivityFilters,
      picker: TDatePicker
    ) => {
      if (moment(e.target.value).valueOf() > picker.maxValue) {
        dispatch(
          userActivityTracingActions.handleChangeFilter({
            ...filters,
            [key]: picker.maxDate,
          })
        );
        return;
      }

      if (moment(e.target.value).valueOf() < picker.minValue) {
        dispatch(
          userActivityTracingActions.handleChangeFilter({
            ...filters,
            [key]: picker.minDate,
          })
        );
        return;
      }

      if (isNaN(moment(e.target.value).valueOf())) {
        dispatch(
          userActivityTracingActions.handleChangeFilter({
            ...filters,
            [key]: moment().format("YYYY-MM-DD"),
          })
        );
        return;
      }

      dispatch(
        userActivityTracingActions.handleChangeFilter({
          ...filters,
          [key]: e.target.value,
        })
      );
    },
    [dispatch, filters]
  );

  const dataTable = useMemo(() => {
    switch (headerTab) {
      case "earning":
        return earningList;

      case "spending":
        return spendingList;

      case "wallet":
        return walletList;

      default:
        return [];
    }
  }, [earningList, headerTab, spendingList, walletList]);

  const fetchSuggestList = useCallback(async (email: string, _page = 1, _limit?: number) => {
    try {
      const res = await userActivityTrackingApi.getUserActivityTrackingSuggest({
        email,
      });
      return {
        total: 0,
        data: res.data.map((item) => {
          return {
            email: item,
          };
        }),
      };
    } catch {
      return null;
    }
  }, []);

  const paramsQuery = useMemo(() => {
    return removeEmptyElementFromObj({
      page: filters.page,
      limit: filters.limit,
      type: headerTab,
      email: filters.email,
      from: filters.from,
      to: filters.to,
    });
  }, [filters.email, filters.from, filters.page, filters.limit, filters.to, headerTab]);

  const paramsDebounce = useDebounce(paramsQuery, 400);

  useEffect(() => {
    dispatch(userActivityAsyncActions.fetchUserActivityTrackingList(paramsDebounce));
  }, [dispatch, paramsDebounce]);

  return (
    <div className="grid grid-cols-none grid-rows-[120px_1fr] h-full pb-7">
      <SystemHeader
        tab={headerTab}
        onSetTab={handleClickChangeHeaderTab}
        tabOptions={tabOptions}
        pageTitle="User's Activity Tracking"
        additionalHeaderComponent={
          <SearchBar
            handleSubmitQuery={handleSubmitQuery}
            // callbackApi={fetchSuggestList}
            placeHolder="Search users by email"
            textNoResult="No users found"
            textSearchAll="Press Enter to search all users"
            filterField={searchField}
          />
        }
      />
      <div className="px-9">
        <div className="mt-4 flex justify-end">
          <div className="flex gap-x-5 text-right">
            <div className="relative flex items-center gap-x-2">
              <div>From</div>
              <Input
                type="date"
                className="input-sm input-border cursor-pointer input-date"
                value={filters.from}
                onChange={(e) => handleChangeDate(e, "from")}
                onBlur={(e) => handleBlurDate(e, "from", fromDatePicker)}
                min={fromDatePicker.minDate}
                max={fromDatePicker.maxDate}
              />
            </div>
            <div className="relative flex items-center gap-x-2">
              <div>To</div>
              <Input
                type="date"
                className="input-sm input-border cursor-pointer input-date"
                value={filters.to}
                onChange={(e) => handleChangeDate(e, "to")}
                onBlur={(e) => handleBlurDate(e, "to", toDatePicker)}
                min={toDatePicker.minDate}
                max={toDatePicker.maxDate}
              />
            </div>
          </div>
        </div>
        <Table
          columns={columns}
          data={dataTable as unknown as IColumnTableData[]}
          textNoDataSearch="No users found for this search"
          handleChangePage={handleChangePage}
          isQuery={!!filters.email}
          filter={{
            ...filters,
            size: filters.limit,
          }}
          isDisplayHeaderCenter={true}
          handleChangeItemPerPage={handleChangeItemPerPage}
          customDisplayData="flex flex-row items-center justify-center"
        />
      </div>
    </div>
  );
};

export default UserActivityTrackingComponent;
