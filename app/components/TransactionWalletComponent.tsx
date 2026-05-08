import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo } from "react";
import { listLoginSNS } from "../constants/social";
import transactionWalletAPI from "../features/transactionWallet/transactionWalletAPI";
import {
  IFiltersTransactionWallet,
  ITransactionWallet,
  transactionWalletActions,
  transactionWalletAsyncActions,
} from "../features/transactionWallet/transactionWalletSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { shortenAddress, shortenString } from "../utils/format";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import SearchTerm from "./commons/SearchTerm";
import Table, { IColumn } from "./commons/Table";
import { TDatePicker } from "./UserActivityTrackingComponent";
import Tooltip from "./bases/Tooltip";
import classNames from "classnames";

const listTransactionType = [
  { label: "Date", value: "all" },
  { label: "Sign-up Date", value: "signup_date" },
  { label: "Wallet Registration Date", value: "wallet_register_date" },
];

const listTransactionWalletType = [
  { label: "Wallet", value: "all" },
  { label: "TOO3 Wallet", value: "TOO3 Wallet" },
  { label: "Metamask Wallet", value: "Metamask Wallet" },
];

const listSearchBy = [
  { label: "User ID", value: "user_id" },
  {
    label: "Wallet Address",
    value: "wallet_address",
  },
];

const TransactionWalletComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { filters, transactionWalletList } = useAppSelector((state) => state.transactionWallet);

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

  const columns: IColumn<ITransactionWallet>[] = [
    {
      title: "Sign-up Date",
      dataIndex: "user",
      sortable: false,
      render: (text, item) => (
        <div className="white">{moment(item?.user?.createdAt).format("YYYY-MM-DD HH:mm:ss")}</div>
      ),
      // width: "25%",
    },
    {
      title: "Wallet Registration Date",
      dataIndex: "createdAt",
      sortable: false,
      render: (text) => {
        return <div className="white">{moment(text as string).format("YYYY-MM-DD HH:mm:ss")}</div>;
      },
      // width: "30%",
    },
    {
      title: "Type",
      dataIndex: "walletType",
      sortable: false,
    },
    {
      title: "Wallet address",
      dataIndex: "address",
      sortable: false,
      render: (text, item) => {
        return (
          <a
            rel="noreferrer"
            href={`${process.env.NEXT_PUBLIC_BSC_MAINNET_SCAN}${item?.address}`}
            target="_blank"
          >
            {shortenAddress(String(text))}
          </a>
        );
      },
      // width: "18%",
    },
    {
      title: "User ID",
      dataIndex: "user",
      sortable: false,
      customHeaderTable: "pl-[48px]",
      // width: "18%",
      render: (user: any) => {
        if (!user) return "-";
        return (
          <div className="flex flex-row items-center gap-2">
            <div className="w-[27px] h-[27px]">
              {user.social && (
                <div className={listLoginSNS.find((ele) => ele.type === user.social?.type)?.class}>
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
                onClick={() => handleClickEmail(user?.email || user?.social?.socialId, user?.id)}
              >
                {shortenString((user.email as string) || (user?.social?.socialId as string), 20)}
              </div>
            </Tooltip>
          </div>
        );
      },
    },
    {
      title: "Detail Information",
      render: (text, item) => {
        return (
          <Button
            className="btn btn-primary btn-md"
            onClick={() =>
              router.push(
                `/user-management/member-list/member-details?email=${item?.user.email}&id=${item?.userId}`
              )
            }
          >
            View
          </Button>
        );
      },
    },
  ];

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: filters.toTime ? moment(filters.toTime).valueOf() : moment().valueOf(),
      maxDate: filters.toTime
        ? moment(filters.toTime).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [filters]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(filters.fromTime).valueOf(),
      minDate: moment(filters.fromTime).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [filters]);

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        transactionWalletActions.setFilter({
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
        transactionWalletActions.setFilter({
          ...filters,
          page,
          limit: size,
        })
      );
    },
    [filters, dispatch]
  );

  const fetchSuggestList = useCallback(async () => {
    try {
      const res = await transactionWalletAPI.getTransactionWalletList({
        page: 1,
        limit: filters.limit,
        search: filters.search,
        searchBy: filters.searchBy,
      });
      return {
        total: res.data.total,
        data: res.data.data.map((item) => {
          switch (filters.searchBy) {
            case "user_id":
              return item.user?.email.toString();
            case "wallet_address":
              return item.address;

            default:
              return null;
          }
        }),
      };
    } catch {
      return null;
    }
  }, [filters]);

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IFiltersTransactionWallet) => {
      dispatch(transactionWalletActions.setFilter({ ...filters, [keyToChange]: value }));
    },
    [dispatch, filters]
  );

  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof IFiltersTransactionWallet) => {
      let datePicked = value;
      if (
        (keyToChange === "fromTime" || keyToChange === "toTime") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(transactionWalletActions.setFilter({ ...filters, [keyToChange]: datePicked }));
      }
      if (
        (keyToChange === "fromTime" &&
          (!filters.toTime || moment(datePicked).valueOf() > moment(filters.toTime).valueOf())) ||
        (keyToChange === "toTime" &&
          moment(datePicked).valueOf() < moment(filters.fromTime).valueOf())
      )
        dispatch(
          transactionWalletActions.setFilter({
            ...filters,
            fromTime: String(datePicked),
            toTime: String(datePicked),
          })
        );
    },
    [dispatch, filters]
  );

  const handleClickSearch = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({ ...filters });
      dispatch(
        transactionWalletAsyncActions.fetchTransactionWalletList({
          ...params,
          page: 1,
        })
      );
    } catch {
      return;
    }
  }, [dispatch, filters]);

  useEffect(() => {
    const args = removeEmptyElementFromObj({ ...filters });
    dispatch(transactionWalletAsyncActions.fetchTransactionWalletList(args));
  }, [dispatch, filters.page, filters.limit]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Transaction {">"} Wallet list
      </div>
      <div className="relative flex flex-col border-t gap-5">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline pl-6">
          Wallet Registration List
        </p>
        <div className="px-12 gap-12 flex flex-row">
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
            value={filters.fromTime}
            min={fromDatePicker.minDate}
            max={fromDatePicker.maxDate}
            onChange={(e) => handleChangeFilters(e.target.value, "fromTime")}
            onBlur={(e) => handleBlurInput(e.target.value, "fromTime")}
            placeholder="From"
            required={true}
          />
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
            value={filters.toTime}
            min={toDatePicker.minDate}
            max={toDatePicker.maxDate}
            onChange={(e) => handleChangeFilters(e.target.value, "toTime")}
            onBlur={(e) => handleBlurInput(e.target.value, "toTime")}
            placeholder={filters.fromTime ? "" : "To"}
            required={true}
          />
        </div>
        <div className="px-12 gap-8 flex flex-row">
          <SelectBox
            defaultValue={filters.typeDateFilter}
            options={listTransactionType}
            onChange={(value) => handleChangeFilters(value, "typeDateFilter")}
            customClassName="text-[14px]"
          />
          <SelectBox
            defaultValue={filters.walletType}
            options={listTransactionWalletType}
            onChange={(value) => handleChangeFilters(value, "walletType")}
            customClassName="text-[14px]"
          />
          <SelectBox
            defaultValue={filters.searchBy}
            options={listSearchBy}
            onChange={(value) => handleChangeFilters(value, "searchBy")}
            customClassName="text-[14px]"
          />
          <SearchTerm
            handleChangeInput={(value) => handleChangeFilters(value, "search")}
            placeHolder={filters.searchBy}
            defaultValue={filters.search}
            callbackApi={fetchSuggestList}
            handleEnterSearch={handleClickSearch}
          />
          <Button className="btn btn-primary btn-md w-1/2" onClick={handleClickSearch}>
            Search
          </Button>
        </div>
      </div>
      <div className="col-span-1 border-t">
        <Table
          displayTotal
          columns={columns}
          data={transactionWalletList}
          isQuery={!!filters.search}
          textNoDataSearch="No user account found for this search"
          handleChangePage={handleChangePage}
          filter={{ ...filters, size: filters.limit }}
          handleChangeItemPerPage={handleChangeItemPerPage}
          isRevertIndexNumber={true}
          isDisplayHeaderCenter={true}
          customDisplayData="flex flex-row items-center justify-center"
        />
      </div>
    </div>
  );
};
export default TransactionWalletComponent;
