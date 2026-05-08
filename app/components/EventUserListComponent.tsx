import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import eventAPI from "../features/event/eventAPI";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import { capitalizeFirstLetter, removeEmptyElementFromObj } from "../utils/utils";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import SearchTerm from "./commons/SearchTerm";
import Table, { IColumn } from "./commons/Table";

import { listLoginSNS } from "../constants/social";

const searchType = [{ value: "id", label: "ID" }];

const paymentMethod = [
  { value: "", label: "Payment Method" },
  { value: "automatic_join", label: "Automatic Join" },
  { value: "automatic_end", label: "Automatic End" },
  { value: "manual", label: "Manual" },
];

import { EEventPartnerSite } from "../features/event/eventListSlice";
import {
  IFiltersEventUserList,
  eventUserListActions,
  eventUserListAsyncActions,
} from "../features/event/eventUserListSlice";

const initialEventData = {
  name: "",
  type: "content",
  startDate: moment().format("YYYY-MM-DD HH:mm"),
  endDate: moment().format("YYYY-MM-DD HH:mm"),
  paymentMethod: "manual",
  token: "1",
  amount: undefined,
  limitType: "user",
  limitAmount: undefined,
  partnerSite: EEventPartnerSite.TOOMICS,
  contentsCode: "",
  missionEpisode: undefined,
  link: "",
  eventDetail: "",
  imageName: "",
  imageUrl: "",
  thumbnailUrl: "",
  status: "",
};

const EventUserListComponent = () => {
  const router = useRouter();
  const id = router.query.id;
  const dispatch = useAppDispatch();

  const [eventData, setEventData] = useState<any>(initialEventData);

  const columns: IColumn<any>[] = [
    {
      title: "Event Type",
      dataIndex: "event",
      render: (event) => {
        return <>{capitalizeFirstLetter(String(event.type))}</>;
      },
      customClassTd: "min-w-[110px]",
    },
    {
      title: "Event Participation Date",
      dataIndex: "createdAt",
      render: (text) => {
        if (!text) return;
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
      customClassTd: "min-w-[120px]",
    },
    {
      title: "Payment Type",
      dataIndex: "event",
      render: (event) => {
        return <>{event.token == 1 ? "FLKZ" : "EP"}</>;
      },
      customClassTd: "min-w-[130px]",
    },
    {
      title: "Payment Method",
      dataIndex: "event",
      render: (event) => {
        return <>{paymentMethod.find((i) => i.value === event.paymentMethod)?.label || ""}</>;
      },
      customClassTd: "min-w-[150px]",
    },
    {
      title: "Amount",
      dataIndex: "willEarnAmount",
      render: (val) => {
        return (
          <div className="whitespace-nowrap">
            {shortenString(formatIntBalance(val as string), 10, true)}
          </div>
        );
      },
    },
    {
      title: "Limit",
      dataIndex: "event",
      render: (event, item) => {
        return (
          <div className="whitespace-nowrap">
            {event.limitType === "user" ? "User" : event.limitType === "rt" ? "EP" : "FLKZ"}(
            {formatIntBalance(item.limitCalculateNumber)}/
            {shortenString(formatIntBalance(event.limitAmount as string), 10, true)})
          </div>
        );
      },
    },
    {
      title: "Contents Code",
      dataIndex: "event",
      render: (event) => {
        return <>{event.contentsCode}</>;
      },
      customClassTd: "min-w-[100px]",
    },
    {
      title: "ID",
      dataIndex: "user",
      render: (user) => {
        return (
          <>
            <div
              className="flex flex-row items-center gap-2 cursor-pointer"
              onClick={() =>
                user.email
                  ? router.push(
                      `/user-management/member-list/member-details?email=${user.email}&id=${user.id}`
                    )
                  : router.push(
                      `/user-management/member-list/member-details?id=${user?.social?.userId}`
                    )
              }
            >
              {user?.social && (
                <div className="w-[27px] h-[27px]">
                  <div
                    className={listLoginSNS.find((ele) => ele.type === user.social?.type)?.class}
                  >
                    {listLoginSNS.find((ele) => ele.type === user.social?.type)?.icon}
                  </div>
                </div>
              )}
              <div>
                {shortenString(
                  user.email || (user?.social?.socialId as string),
                  user?.email ? 20 : 18
                )}
              </div>
            </div>
          </>
        );
      },
      customClassTd: "min-w-[150px]",
    },
  ];

  const { eventUserList, filters } = useAppSelector((state) => state.eventUserList);

  useEffect(() => {
    return () => {
      dispatch(eventUserListActions.resetState());
    };
  }, []);

  useEffect(() => {
    if (id) {
      eventAPI.getEventById({ id: id }).then((res: any) => {
        const eventRespontData = {
          ...res.data,
        };
        setEventData(eventRespontData);
      });
    }
  }, [id]);

  useEffect(() => {
    const params = removeEmptyElementFromObj({ ...filters });
    dispatch(
      eventUserListAsyncActions.fetchEventUserList({
        ...params,
        id: Number(id),
      })
    );
  }, [dispatch, filters.page, filters.limit]);

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IFiltersEventUserList) => {
      dispatch(
        eventUserListActions.setFilter({ ...filters, id: Number(id), [keyToChange]: value })
      );
    },
    [dispatch, filters]
  );

  const handleClickSearch = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({ ...filters });
      dispatch(
        eventUserListAsyncActions.fetchEventUserList({
          ...params,
          id: Number(id),
          page: 1,
        })
      );
    } catch {
      return;
    }
  }, [dispatch, filters]);

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(eventUserListActions.setFilter({ ...filters, id: Number(id), page }));
    },
    [dispatch, filters]
  );

  const handleChangeItemPerPage = useCallback(
    (limit: number, page: number) => {
      dispatch(eventUserListActions.setFilter({ ...filters, id: Number(id), limit, page }));
    },
    [dispatch, filters]
  );

  const fetchSuggestList = useCallback(async () => {
    try {
      const res: any = await eventAPI.getEventUserList({
        id: Number(id),
        page: 1,
        limit: 5,
        email: filters.email,
      });
      return {
        total: res.data.total,
        data: res.data.data.map((item: any) => {
          return item.user.email.toString();
        }),
      };
    } catch {
      return null;
    }
  }, [filters]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Event {">"} Event User List
      </div>
      <div className="relative pt-5 flex flex-col border-t gap-5">
        <div className="font-bold text-[#171717]/90 text-[18px]">Event User List</div>
        <div className="flex items-center justify-between">
          <div className="gap-6 flex flex-row">
            <Input
              type="date"
              className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
              value={filters.fromTime}
              onChange={(e) => {
                handleChangeFilters(e.target.value, "fromTime");
              }}
              max={filters?.toTime}
            />
            <Input
              type="date"
              className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
              value={filters.toTime}
              onChange={(e) => {
                handleChangeFilters(e.target.value, "toTime");
              }}
              min={filters?.fromTime}
            />
            <SelectBox
              defaultValue={"id"}
              options={searchType}
              onChange={() => {}}
              customClassName="text-[14px] !min-w-[160px]"
            />
            <SearchTerm
              handleChangeInput={(value) => handleChangeFilters(value, "email")}
              placeHolder="ID"
              handleEnterSearch={handleClickSearch}
              callbackApi={fetchSuggestList}
            />
            <Button className="btn btn-primary btn-md w-1/2" onClick={handleClickSearch}>
              Search
            </Button>
          </div>
          <div className="flex gap-3">
            <Button
              className="btn btn-md btn-mono"
              onClick={() => router.push(`/event/detail-list?id=${id}`)}
            >
              Event Action List
            </Button>
            <Button
              className="btn btn-md btn-secondary"
              onClick={() => router.push(`/event/edit?id=${id}`)}
              disabled={eventData?.status === "ended"}
            >
              Edit
            </Button>
          </div>
        </div>
        <div className="border-t mt-5">
          <Table
            displayTotal
            columns={columns}
            data={eventUserList}
            isQuery={!!filters.email || !!filters.fromTime || !!filters.toTime}
            textNoDataSearch="No user found for this search"
            handleChangePage={handleChangePage}
            filter={{ ...filters, size: filters.limit }}
            handleChangeItemPerPage={handleChangeItemPerPage}
            isRevertIndexNumber={true}
            isDisplayHeaderCenter={true}
            customDisplayData="flex flex-row items-center justify-center"
          />
        </div>
      </div>
    </div>
  );
};

export default EventUserListComponent;
