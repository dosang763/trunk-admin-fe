import BigNumber from "bignumber.js";
import moment from "moment";
import Image from "next/image";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import PlusIcon from "../../public/svg/plus-icon.svg";
import eventAPI from "../features/event/eventAPI";
import {
  IEventData,
  IFiltersEventList,
  eventListActions,
  eventListAsyncActions,
} from "../features/event/eventListSlice";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import { capitalizeFirstLetter, removeEmptyElementFromObj } from "../utils/utils";
import { Button } from "./bases/Button";
import SelectBox from "./bases/SelectBox";
import SearchTerm from "./commons/SearchTerm";
import Table, { IColumn } from "./commons/Table";

const eventType = [
  { value: "", label: "Event Type" },
  { value: "content", label: "Content" },
];

const eventStatus = [
  { value: "", label: "Event Status" },
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "Ongoing" },
  { value: "ended", label: "Ended" },
];

const paymentMethod = [
  { value: "", label: "Payment Method" },
  { value: "automatic_join", label: "Automatic Join" },
  { value: "automatic_end", label: "Automatic End" },
  { value: "manual", label: "Manual" },
];

const EventListComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const rewardPool = (userQualifiedCout: number, amount: string, limitAmount: string) => {
    const numericAmount = Number(amount);
    const numericLimitAmount = Number(limitAmount);
    if (
      new BigNumber(userQualifiedCout).multipliedBy(numericAmount).isGreaterThan(numericLimitAmount)
    ) {
      return new BigNumber(limitAmount).toString();
    }
    return new BigNumber(userQualifiedCout).multipliedBy(numericAmount).toString();
  };

  const columns: IColumn<any>[] = [
    {
      title: "Event Type",
      dataIndex: "type",
      render: (text) => {
        return <>{capitalizeFirstLetter(String(text))}</>;
      },
      customClassTd: "min-w-[110px]",
    },
    {
      title: "Partner Site",
      dataIndex: "partnerSite",
      render: (text) => {
        return <>{capitalizeFirstLetter(String(text))}</>;
      },
      customClassTd: "min-w-[110px]",
    },
    {
      title: "Start Date",
      dataIndex: "startDate",
      render: (text) => {
        if (!text) return;
        return moment(String(text)).format("YYYY-MM-DD HH:mm");
      },
      customClassTd: "min-w-[120px]",
    },
    {
      title: "End Date",
      dataIndex: "endDate",
      render: (text) => {
        if (!text) return;
        return moment(String(text)).format("YYYY-MM-DD HH:mm");
      },
      customClassTd: "min-w-[120px]",
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (text) => {
        return <>{capitalizeFirstLetter(String(text))}</>;
      },
      customClassTd: "min-w-[100px]",
    },
    {
      title: "Payment Type",
      dataIndex: "token",
      render: (val) => {
        return <>{val == 1 ? "FLKZ" : "EP"}</>;
      },
      customClassTd: "min-w-[130px]",
    },
    {
      title: "Payment Method",
      dataIndex: "paymentMethod",
      render: (text) => {
        return <>{paymentMethod.find((item) => item.value === text)?.label || ""}</>;
      },
      customClassTd: "min-w-[150px]",
    },
    {
      title: "Amount",
      dataIndex: "amount",
      render: (text) => {
        return (
          <div className="whitespace-nowrap">
            {shortenString(formatIntBalance(text as string), 10, true)}
          </div>
        );
      },
    },
    {
      title: "Participants",
      dataIndex: "userQualifiedCout",
      render: (text) => {
        return (
          <div className="whitespace-nowrap">
            {shortenString(formatIntBalance(text as string), 10, true)}
          </div>
        );
      },
    },
    {
      title: "Limit",
      render: (text, item) => {
        return (
          <div
            className="whitespace-nowrap cursor-pointer"
            onClick={() => router.push(`/event/user-list?id=${item?.id}`)}
          >
            {item.limitType === "user" ? "User" : item.limitType === "rt" ? "EP" : "FLKZ"}(
            {item.limitType === "user"
              ? item.userQualifiedCout
              : rewardPool(item.userQualifiedCout, item.amount, item.limitAmount)}
            {"/"}
            {shortenString(formatIntBalance(item.limitAmount as string), 10, true)})
          </div>
        );
      },
    },
    {
      title: "Event Name",
      dataIndex: "name",
      render: (text, item) => {
        return (
          <div
            className="line-clamp-2 text-ellipsis cursor-pointer"
            onClick={() => router.push(`/event/detail?id=${item?.id}`)}
          >
            {text}
          </div>
        );
      },
      customClassTd: "min-w-[150px]",
    },

    {
      title: "Event Action List",
      render: (text, item) => {
        return (
          <div className="flex justify-center">
            <Button
              className="btn btn-mono btn-md"
              onClick={() => router.push(`/event/detail-list?id=${item?.id}`)}
            >
              View
            </Button>
          </div>
        );
      },
      customClassTd: "min-w-[140px]",
    },
    {
      title: "Delete",
      render: (text, item) => {
        return (
          <Button
            className="btn btn-primary btn-md"
            onClick={() => handleOnOpenModalDeleteEvent(item as IEventData)}
            disabled={
              item.status === "ongoing" || (item.status === "ended" && item.userQualifiedCout > 0)
            }
          >
            Delete
          </Button>
        );
      },
      customHeaderTable: "text-center",
    },
    {
      title: "Image",
      dataIndex: "thumbnailUrl",
      render: (url: string, item) => {
        const previewImage = () => {
          dispatch(
            modalSliceActions.addToQueue({
              type: "popup/preview-image-modal",
              propsState: item.imageUrl,
            })
          );
        };

        return (
          <Image
            src={url}
            height={40}
            width={40}
            alt="thumbnail"
            className="object-cover cursor-pointer"
            onClick={() => previewImage()}
          />
        );
      },
    },
  ];

  const { eventList, filters } = useAppSelector((state) => state.eventList);

  useEffect(() => {
    return () => {
      dispatch(eventListActions.resetState());
    };
  }, []);

  useEffect(() => {
    const params = removeEmptyElementFromObj({ ...filters });
    dispatch(
      eventListAsyncActions.fetchEventList({
        ...params,
      })
    );
  }, [dispatch, filters.page, filters.limit]);

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IFiltersEventList) => {
      dispatch(eventListActions.setFilter({ ...filters, [keyToChange]: value }));
    },
    [dispatch, filters]
  );

  const handleClickSearch = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({ ...filters });
      dispatch(
        eventListAsyncActions.fetchEventList({
          ...params,
          page: 1,
        })
      );
    } catch {
      return;
    }
  }, [dispatch, filters]);

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(eventListActions.setFilter({ ...filters, page }));
    },
    [dispatch, filters]
  );

  const handleChangeItemPerPage = useCallback(
    (limit: number, page: number) => {
      dispatch(eventListActions.setFilter({ ...filters, limit, page }));
    },
    [dispatch, filters]
  );

  const handleOnDeleteBtnClicked = useCallback(
    async (event: IEventData) => {
      try {
        await eventAPI.deleteEvent({ id: event.id });
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Delete successfully",
            type: "success",
          })
        );
        handleClickSearch();
      } catch {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Delete failed",
            type: "danger",
          })
        );
      }
    },
    [dispatch, filters]
  );

  const handleOnOpenModalDeleteEvent = useCallback(
    (event: IEventData) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          title: "Are you sure you want to delete this record?",
          onActionHandler: () => handleOnDeleteBtnClicked(event),
          confirmText: "Delete",
        })
      );
    },
    [dispatch, handleOnDeleteBtnClicked]
  );

  const fetchSuggestList = useCallback(async () => {
    try {
      const res = await eventAPI.getEventList({
        page: 1,
        limit: 5,
        name: filters.name,
      });
      return {
        total: res.data.total,
        data: res.data.data.map((item) => {
          return item.name.toString();
        }),
      };
    } catch {
      return null;
    }
  }, [filters]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Event
      </div>
      <div className="relative pt-5 flex flex-col border-t gap-5">
        <div className="font-bold text-[#171717]/90 text-[18px]">Event List</div>
        <div className="flex items-start justify-between">
          <div className="gap-6 flex flex-row">
            <SelectBox
              defaultValue={""}
              options={eventType}
              onChange={(value) => handleChangeFilters(value, "type")}
              customClassName="text-[14px] !min-w-[160px]"
            />
            <SelectBox
              defaultValue={""}
              options={eventStatus}
              onChange={(value) => handleChangeFilters(value, "status")}
              customClassName="text-[14px] !min-w-[160px]"
            />
            <SelectBox
              defaultValue={""}
              options={paymentMethod}
              onChange={(value) => handleChangeFilters(value, "paymentMethod")}
              customClassName="text-[14px] !min-w-[160px]"
            />
            <SearchTerm
              handleChangeInput={(value) => handleChangeFilters(value, "name")}
              placeHolder="Event name"
              handleEnterSearch={handleClickSearch}
              callbackApi={fetchSuggestList}
            />
            <Button className="btn btn-primary btn-md w-1/2" onClick={handleClickSearch}>
              Search
            </Button>
          </div>
          <Button
            className="flex items-center gap-1 btn btn-md btn-secondary"
            onClick={() => {
              router.push("/event/register");
            }}
          >
            <Image src={PlusIcon} alt="plus-icon" />
            <span>Register</span>
          </Button>
        </div>
        <div className="border-t mt-5">
          <Table
            displayTotal
            columns={columns}
            data={eventList}
            isQuery={
              !!filters.name || !!filters.type || !!filters.status || !!filters.paymentMethod
            }
            textNoDataSearch="No event found for this search"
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

export default EventListComponent;
