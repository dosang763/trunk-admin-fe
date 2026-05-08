import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import eventAPI from "../features/event/eventAPI";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { shortenString } from "../utils/format";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import SearchTerm from "./commons/SearchTerm";
import Table, { IColumn } from "./commons/Table";

import { listLoginSNS } from "../constants/social";

const searchType = [{ value: "id", label: "ID" }];

import {
  IFiltersEventDetailList,
  eventDetailListActions,
  eventDetailListAsyncActions,
} from "../features/event/eventDetailListSlice";

const EventDetailListComponent = () => {
  const router = useRouter();
  const id = router.query.id;
  const dispatch = useAppDispatch();

  const columns: IColumn<any>[] = [
    {
      title: "Time",
      dataIndex: "createdAt",
      render: (val) => {
        return <>{moment(String(val)).format("YYYY-MM-DD HH:mm:ss")}</>;
      },
      customClassTd: "min-w-[110px]",
    },
    {
      title: "Action",
      render: (text, item) => {
        return (
          <>
            Reed - {item?.comics} - ep {item?.episode}
          </>
        );
      },
      customClassTd: "min-w-[200px]",
    },
    {
      title: "ToonCode",
      dataIndex: "toonCode",
      render: (val) => {
        return <>{val}</>;
      },
      customClassTd: "min-w-[120px]",
    },
    {
      title: "EpisodCode",
      dataIndex: "episodeCode",
      render: (val) => {
        return <>{val}</>;
      },
      customClassTd: "min-w-[120px]",
    },
    {
      title: "Ep Count",
      render: (text, item) => {
        return (
          <>
            {item?.episodeMissionCount}/{item?.event.missionEpisode}
          </>
        );
      },
      customClassTd: "min-w-[120px]",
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

  const { eventDetailList, filters } = useAppSelector((state) => state.eventDetailList);

  useEffect(() => {
    return () => {
      dispatch(eventDetailListActions.resetState());
    };
  }, []);

  useEffect(() => {
    const params = removeEmptyElementFromObj({ ...filters });
    dispatch(
      eventDetailListAsyncActions.fetchEventDetailList({
        ...params,
        id: Number(id),
      })
    );
  }, [dispatch, filters.page, filters.limit]);

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IFiltersEventDetailList) => {
      dispatch(
        eventDetailListActions.setFilter({
          ...filters,
          id: Number(id),
          [keyToChange]: value,
        })
      );
    },
    [dispatch, filters]
  );

  const handleClickSearch = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({ ...filters });
      dispatch(
        eventDetailListAsyncActions.fetchEventDetailList({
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
      dispatch(eventDetailListActions.setFilter({ ...filters, id: Number(id), page }));
    },
    [dispatch, filters]
  );

  const handleChangeItemPerPage = useCallback(
    (limit: number, page: number) => {
      dispatch(eventDetailListActions.setFilter({ ...filters, id: Number(id), limit, page }));
    },
    [dispatch, filters]
  );

  const fetchSuggestList = useCallback(async () => {
    try {
      const res: any = await eventAPI.getEventDetailList({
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
        Admin {">"} Event {">"} Event Action List
      </div>
      <div className="relative pt-5 flex flex-col border-t gap-5">
        <div className="font-bold text-[#171717]/90 text-[18px]">Event Detail</div>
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
              onChange={() => { }}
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
              onClick={() => router.push(`/event/user-list?id=${id}`)}
            >
              User List
            </Button>
          </div>
        </div>
        <div className="border-t mt-5">
          <Table
            displayTotal
            columns={columns}
            data={eventDetailList}
            isQuery={!!filters.email || !!filters.fromTime || !!filters.toTime}
            textNoDataSearch="No record found for this search"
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

export default EventDetailListComponent;
