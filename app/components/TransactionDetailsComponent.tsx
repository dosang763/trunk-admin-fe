import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo } from "react";
import { listLoginSNS } from "../constants/social";
import transDetailAPI from "../features/transDetail/transDetailAPI";
import {
  IFiltersTransDetail,
  ITransDetail,
  transDetailActions,
  transDetailAsyncActions,
} from "../features/transDetail/transDetailSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import {
  capitalizeFirstLetter,
  checkOnlyNullOrUndefined,
  convertRarity,
  removeEmptyElementFromObj,
} from "../utils/utils";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import Tooltip from "./bases/Tooltip";
import SearchTerm from "./commons/SearchTerm";
import Table, { IColumn } from "./commons/Table";
import { TDatePicker } from "./UserActivityTrackingComponent";

const listPaymentMethod = [
  { label: "Token", value: "all" },
  { label: "FLKZ", value: "sgt" },
  { label: "EP", value: "srt" },
];

const listTypeNft = [
  { label: "NFT", value: "all" },
  { label: "Characters", value: "characters" },
  { label: "Equipment", value: "equipment" },
  { label: "Badges", value: "badge" },
];

const listSearchBy = [
  { label: "NFT #", value: "nft" },
  { label: "Rarity", value: "rarity" },
  { label: "Level", value: "level" },
  { label: "Mint Count", value: "mint-count" },
  { label: "Owner", value: "owner" },
  { label: "Seller", value: "seller" },
];

// interface Props {}

const TransactionDetailsComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { transDetailList, filters } = useAppSelector((state) => state.transDetail);
  const { list } = useAppSelector((state) => state.mintingPolicyConfiguration);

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

  const columns: IColumn<ITransDetail>[] = [
    {
      title: "Transaction Date",
      dataIndex: "createdAt",
      render: (text) => {
        if (!text) return;
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Payment Method",
      dataIndex: "paymentMethod",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Volume",
      dataIndex: "cointsSpent",
      render: (text) => {
        return (
          <Tooltip message={formatIntBalance(text as string, 18)} className="whitespace-nowrap">
            <div className="whitespace-nowrap">
              {shortenString(formatIntBalance(text as string), 10, true)}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: "Service Fee",
      dataIndex: "serviceFee",
      render: (text) => {
        return (
          <Tooltip message={formatIntBalance(text as string, 18)} className="whitespace-nowrap">
            <div className="whitespace-nowrap">
              {shortenString(formatIntBalance(text as string), 10, true)}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: "Type",
      dataIndex: "type",
      render: (text) => {
        return <>{capitalizeFirstLetter(String(text))}</>;
      },
    },
    {
      title: "NFT#",
      dataIndex: "nftId",
      render: (text) => {
        return <>{text ? text : "-"}</>;
      },
    },
    {
      title: "Rarity",
      dataIndex: "rarity",
      render: (text) => {
        return <>{text || "-"}</>;
      },
    },
    {
      title: "Level",
      dataIndex: "level",
      render: (text) => {
        return <>{text || "-"}</>;
      },
    },
    {
      title: "Mint Count",
      dataIndex: "mintCount",
      render: (text) => {
        return (
          <>
            {checkOnlyNullOrUndefined(text) === text
              ? `${text}/${list[0]?.maximumMintingTimePerCharacter}`
              : "-"}
          </>
        );
      },
    },
    {
      title: "Seller",
      dataIndex: "fromUser",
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
                  user?.email ? 20 : 18
                )}
              </div>
            </Tooltip>
          </div>
        );
      },
    },
    {
      title: "Owner",
      dataIndex: "toUser",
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
                  "text-sky-600": user?.userSanctions?.status !== "banned",
                })}
                onClick={() => handleClickEmail(user?.email || user?.social?.socialId, user?.id)}
              >
                {shortenString(
                  (user?.email as string) || (user?.social?.socialId as string),
                  user?.email ? 20 : 18
                )}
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
                `/user-management/member-list/member-details?email=${item?.to}&id=${item?.userId}`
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
      dispatch(transDetailActions.setFilter({ ...filters, page }));
    },
    [dispatch, filters]
  );

  const handleChangeItemPerPage = useCallback(
    (limit: number, page: number) => {
      dispatch(transDetailActions.setFilter({ ...filters, limit, page }));
    },
    [dispatch, filters]
  );

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IFiltersTransDetail) => {
      dispatch(transDetailActions.setFilter({ ...filters, [keyToChange]: value }));
    },
    [dispatch, filters]
  );

  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof IFiltersTransDetail) => {
      let datePicked = value;
      if (
        (keyToChange === "fromTime" || keyToChange === "toTime") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(transDetailActions.setFilter({ ...filters, [keyToChange]: datePicked }));
      }
      if (
        (keyToChange === "fromTime" &&
          (!filters.toTime || moment(datePicked).valueOf() > moment(filters.toTime).valueOf())) ||
        (keyToChange === "toTime" &&
          moment(datePicked).valueOf() < moment(filters.fromTime).valueOf())
      )
        dispatch(
          transDetailActions.setFilter({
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
        transDetailAsyncActions.fetchTransDetailList({
          ...params,
          page: 1,
        })
      );
    } catch {
      return;
    }
  }, [dispatch, filters]);

  const fetchSuggestList = useCallback(async () => {
    try {
      const res = await transDetailAPI.getTransDetail({
        page: 1,
        limit: filters.limit,
        search: filters.search,
        searchBy: filters.searchBy,
      });
      return {
        total: res.data.total,
        data: res.data.data.map((item) => {
          switch (filters.searchBy) {
            case "nft":
              return item.nftId;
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
  }, [filters]);

  useEffect(() => {
    const params = removeEmptyElementFromObj({ ...filters });
    dispatch(
      transDetailAsyncActions.fetchTransDetailList({
        ...params,
      })
    );
  }, [dispatch, filters.page, filters.limit]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Transaction {">"} Details
      </div>
      <div className="relative flex flex-col border-t gap-5">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline pl-6">
          Transaction History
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
            defaultValue={filters.tokenType}
            options={listPaymentMethod}
            onChange={(value) => handleChangeFilters(value, "tokenType")}
            customClassName="text-[14px]"
          />
          <SelectBox
            defaultValue={filters.typeNft}
            options={listTypeNft}
            onChange={(value) => handleChangeFilters(value, "typeNft")}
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
          data={transDetailList}
          isQuery={!!filters.search}
          textNoDataSearch="No user account found for this search"
          handleChangePage={handleChangePage}
          filter={{ ...filters, size: filters.limit }}
          handleChangeItemPerPage={handleChangeItemPerPage}
          isDisplayHeaderCenter={true}
          isRevertIndexNumber={true}
        />
      </div>
    </div>
  );
};

export default TransactionDetailsComponent;
