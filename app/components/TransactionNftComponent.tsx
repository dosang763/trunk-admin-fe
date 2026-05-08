import classNames from "classnames";
import moment from "moment";
import Image from "next/image";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { RARITY, SLOT } from "../classes/Character";
import { listLoginSNS } from "../constants/social";
import userAPI from "../features/user/userAPI";
import {
  INftHistory,
  INftHistoryFilter,
  userActions,
  userAsyncActions,
} from "../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { shortenString } from "../utils/format";
import { capitalizeFirstLetter, removeEmptyElementFromObj } from "../utils/utils";
import { TDatePicker } from "./UserActivityTrackingComponent";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import Tooltip from "./bases/Tooltip";
import SearchTerm from "./commons/SearchTerm";
import Table, { IColumn } from "./commons/Table";

const listCollection = [
  { label: "NFT", value: "all" },
  { label: "Characters", value: "characters" },
  { label: "Equipment", value: "equipment" },
  { label: "Badges", value: "badge" },
];

const listCharactersType = [
  { label: "Common", value: "0" },
  { label: "Rare", value: "1" },
  { label: "Unique", value: "2" },
  { label: "Heroic", value: "3" },
  { label: "Legendary", value: "4" },
];

const listEquipmentType = [
  { label: "Hat", value: "0" },
  { label: "Ring", value: "3" },
  { label: "Medicine", value: "2" },
  { label: "Glasses", value: "1" },
];

const listBadgesType = [
  { label: "Episodes limit", value: "r2e_episode" },
  { label: "Daily earning", value: "daily_earning" },
];

const listSearchBy = [
  { label: "NFT #", value: "id" },
  { label: "Owner", value: "owner" },
];

const TransactionNftComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { nftHistory, nftHistoryFilter } = useAppSelector((state) => state.user);
  const [loading, setLoading] = useState<boolean>(false);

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

  const columns: IColumn<INftHistory>[] = [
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
      title: "IMG",
      dataIndex: "thumbnailUrl",
      render: (text) => {
        if (!text) return "-";
        return <Image src={String(text)} alt={String(text)} height={42} width={42} />;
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
      title: "Type(Lvl)",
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
    {
      title: "Owner",
      dataIndex: "user",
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
      title: "Detail Information",
      render: (_text, item) => {
        return (
          <Button
            className="btn btn-primary btn-md"
            onClick={() =>
              router.push(
                `/user-management/member-list/member-details?email=${item?.email}&id=${item?.userId}`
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
      maxValue: nftHistoryFilter.toTime
        ? moment(nftHistoryFilter.toTime).valueOf()
        : moment().valueOf(),
      maxDate: nftHistoryFilter.toTime
        ? moment(nftHistoryFilter.toTime).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [nftHistoryFilter]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(nftHistoryFilter.fromTime).valueOf(),
      minDate: moment(nftHistoryFilter.fromTime).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [nftHistoryFilter]);

  const listEachCollectionType = useMemo(() => {
    switch (nftHistoryFilter.collection) {
      case "characters":
        return listCharactersType;
      case "equipment":
        return listEquipmentType;
      case "badge":
        return listBadgesType;
      default:
        return [];
    }
  }, [nftHistoryFilter.collection]);

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        userActions.setNftHistoryFilter({
          ...nftHistoryFilter,
          page,
        })
      );
    },
    [dispatch, nftHistoryFilter]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(
        userActions.setNftHistoryFilter({
          ...nftHistoryFilter,
          page,
          size,
        })
      );
    },
    [nftHistoryFilter, dispatch]
  );

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof INftHistoryFilter | null) => {
      if (!keyToChange) return;
      dispatch(userActions.setNftHistoryFilter({ ...nftHistoryFilter, [keyToChange]: value }));
    },
    [dispatch, nftHistoryFilter]
  );

  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof INftHistoryFilter) => {
      let datePicked = value;
      if (
        (keyToChange === "fromTime" || keyToChange === "toTime") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(
          userActions.setNftHistoryFilter({
            ...nftHistoryFilter,
            [keyToChange]: datePicked,
          })
        );
      }
      if (
        (keyToChange === "fromTime" &&
          (!nftHistoryFilter.toTime ||
            moment(datePicked).valueOf() > moment(nftHistoryFilter.toTime).valueOf())) ||
        (keyToChange === "toTime" &&
          moment(datePicked).valueOf() < moment(nftHistoryFilter.fromTime).valueOf())
      )
        dispatch(
          userActions.setNftHistoryFilter({
            ...nftHistoryFilter,
            fromTime: String(datePicked),
            toTime: String(datePicked),
          })
        );
    },
    [dispatch, nftHistoryFilter]
  );

  const handleClickSearch = useCallback(async () => {
    try {
      setLoading(true);
      const params = removeEmptyElementFromObj({
        ...nftHistoryFilter,
        limit: nftHistoryFilter.size,
      });
      await dispatch(
        userAsyncActions.getNFTHistory({
          ...params,
          page: 1,
        })
      );
      setLoading(false);
    } catch {
      return;
    }
  }, [dispatch, nftHistoryFilter]);

  const fetchNftHistoryList = useCallback(async () => {
    try {
      const res = await userAPI.getNFTHistory({
        page: 1,
        limit: nftHistoryFilter.size,
        collection: nftHistoryFilter.collection,
        search: nftHistoryFilter.search,
        searchBy: nftHistoryFilter.searchBy,
        rarity: nftHistoryFilter.collection === "characters" ? nftHistoryFilter.rarity : undefined,
        item: nftHistoryFilter.collection === "equipment" ? nftHistoryFilter.item : undefined,
        benefit: nftHistoryFilter.collection === "badge" ? nftHistoryFilter.benefit : undefined,
      });
      return {
        total: res.data.total,
        data: res.data.data.map((item) => {
          switch (nftHistoryFilter.searchBy) {
            case "id":
              return String(item.id);
            case "owner":
              return item.user.email;
            default:
              return null;
          }
        }),
      };
    } catch {
      return null;
    }
  }, [nftHistoryFilter]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const params = removeEmptyElementFromObj({
        ...nftHistoryFilter,
        limit: nftHistoryFilter.size,
      });
      await dispatch(userAsyncActions.getNFTHistory({ ...params }));
      setLoading(false);
    })();
  }, [dispatch, nftHistoryFilter.page, nftHistoryFilter.size]);

  useEffect(() => {
    switch (nftHistoryFilter.collection) {
      case "characters":
        dispatch(
          userActions.setNftHistoryFilter({
            ...nftHistoryFilter,
            rarity: RARITY.COMMON,
            item: undefined,
            benefit: undefined,
          })
        );
        break;
      case "equipment":
        dispatch(
          userActions.setNftHistoryFilter({
            ...nftHistoryFilter,
            rarity: undefined,
            item: SLOT.HAT,
            benefit: undefined,
          })
        );
        break;
      case "badge":
        dispatch(
          userActions.setNftHistoryFilter({
            ...nftHistoryFilter,
            rarity: undefined,
            item: undefined,
            benefit: "r2e_episode",
          })
        );
        break;
      default:
        dispatch(
          userActions.setNftHistoryFilter({
            ...nftHistoryFilter,
            rarity: undefined,
            item: undefined,
            benefit: undefined,
          })
        );
        break;
    }
  }, [dispatch, nftHistoryFilter.collection]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Transaction {">"} NFT List
      </div>
      <div className="relative flex flex-col border-t gap-5">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline pl-6">NFT History</p>
        <div className="px-12 gap-12 flex flex-row">
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
            value={nftHistoryFilter.fromTime}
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
            value={nftHistoryFilter.toTime}
            min={toDatePicker.minDate}
            max={toDatePicker.maxDate}
            onChange={(e) => handleChangeFilters(e.target.value, "toTime")}
            onBlur={(e) => handleBlurInput(e.target.value, "toTime")}
            placeholder={nftHistoryFilter.fromTime ? "" : "To"}
            required={true}
          />
        </div>
        <div className="px-12 gap-8 flex flex-row">
          <SelectBox
            defaultValue={nftHistoryFilter.collection}
            options={listCollection}
            onChange={(value) => handleChangeFilters(value, "collection")}
            customClassName="text-[14px]"
          />
          {nftHistoryFilter.collection !== "all" && (
            <SelectBox
              defaultValue={
                nftHistoryFilter.collection === "characters"
                  ? nftHistoryFilter.rarity
                  : nftHistoryFilter.collection === "equipment"
                    ? nftHistoryFilter.item
                    : nftHistoryFilter.benefit
              }
              options={listEachCollectionType}
              onChange={(value) =>
                handleChangeFilters(
                  value,
                  nftHistoryFilter.collection === "all"
                    ? null
                    : nftHistoryFilter.collection === "characters"
                      ? "rarity"
                      : nftHistoryFilter.collection === "equipment"
                        ? "item"
                        : "benefit"
                )
              }
              customClassName="text-[14px]"
            />
          )}
          <SelectBox
            defaultValue={nftHistoryFilter.searchBy}
            options={listSearchBy}
            onChange={(value) => handleChangeFilters(value, "searchBy")}
            customClassName="text-[14px]"
          />
          <SearchTerm
            handleChangeInput={(value) => handleChangeFilters(value, "search")}
            placeHolder={capitalizeFirstLetter(
              nftHistoryFilter.searchBy === "id" ? "nft" : nftHistoryFilter.searchBy
            )}
            defaultValue={nftHistoryFilter.search}
            callbackApi={fetchNftHistoryList}
            handleEnterSearch={handleClickSearch}
          />
          <Button className="btn btn-primary btn-md w-1/2" onClick={handleClickSearch}>
            Search
          </Button>
        </div>
      </div>
      <div className="col-span-1 border-t">
        <Table
          columns={columns}
          data={nftHistory}
          textNoDataSearch="No users found for this search"
          handleChangePage={handleChangePage}
          isQuery={!!nftHistoryFilter.search}
          filter={{ ...nftHistoryFilter }}
          handleChangeItemPerPage={handleChangeItemPerPage}
          displayTotal={true}
          isRevertIndexNumber={true}
          isDisplayHeaderCenter={true}
          customDisplayData="flex flex-row items-center justify-center"
          loading={loading}
        />
      </div>
    </div>
  );
};

export default TransactionNftComponent;
