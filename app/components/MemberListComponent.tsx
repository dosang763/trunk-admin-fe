import { AxiosError, AxiosResponse } from "axios";
import BigNumber from "bignumber.js";
import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { listLoginSNS } from "../constants/social";
import { REQUEST_STATUS } from "../features/admin/adminAPI";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import userAPI, { TUserSortBy } from "../features/user/userAPI";
import { IMemberListFilterParams, IPlayer, userActions } from "../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import { removeEmptyElementFromObj } from "../utils/utils";
import { MSG_ERROR } from "../utils/validation";
import { TDatePicker } from "./UserActivityTrackingComponent";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import Tooltip from "./bases/Tooltip";
import SearchTerm from "./commons/SearchTerm";
import Table, { IColumn } from "./commons/Table";
import EditIcon from "./icons/EditIcon";
import {
  adminNotificationsActions,
  adminNotificationsAsyncActions,
} from "../features/customerService/notificationsSlice";

const listTypeUser = [
  { label: "All Users", value: "all" },
  { label: "FLKZ User Transactions", value: "sgt" },
  { label: "EP User Transactions", value: "srt" },
  { label: "Sanctions User Transactions", value: "sanctions" },
];

const listTypeDate = [
  { label: "Sign-up Date", value: "Signup" },
  { label: "Recent Login-in Date", value: "Login" },
  { label: "Delete Account Date", value: "Deleted" },
];

const listSearchBy = [
  { label: "User ID", value: "id" },
  { label: "REF", value: "ref" },
  { label: "IP Used for Sign-up", value: "ip" },
  { label: "PID", value: "pid" },
  { label: "Duplicate PID", value: "duplicate-pid" },
];

const MemberList = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { memberListFilter } = useAppSelector((state) => state.user);

  const [users, setUsers] = useState<IPlayer[]>([]);
  const [timeStampFetch, setTimeStampFetch] = useState<number>();
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const columns: IColumn<IPlayer>[] = [
    {
      title: "REF",
      dataIndex: "publisherId",
      sortable: false,
      render: (text) => {
        return <>{text ? text : "home"}</>;
      },
    },
    {
      title: "ID",
      dataIndex: "email",
      sortable: false,
      customHeaderTable: "pl-[96px]",
      render: (text, item) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <div className="w-[27px] h-[27px]">
              {item?.social && (
                <div className={listLoginSNS.find((ele) => ele.type === item.social?.type)?.class}>
                  {listLoginSNS.find((ele) => ele.type === item.social?.type)?.icon}
                </div>
              )}
            </div>
            <Tooltip
              message={(text as string) || (item?.social?.socialId as string)}
              position="left"
            >
              <div
                className={classNames({
                  "text-red-600": item?.userSanctions?.status === "banned",
                })}
              >
                {shortenString((text as string) || (item?.social?.socialId as string), 20)}
              </div>
            </Tooltip>
          </div>
        );
      },
    },
    {
      title: "PID",
      dataIndex: "userToomics",
      sortable: false,
      render: (text, item) => {
        if (
          item &&
          (!item.userToomics || !item.userToomics.userToomicsId || !item.duplicatePidNumber)
        )
          return "-";
        return (
          <div
            className={classNames({
              "text-red-600": item?.duplicatePidNumber && item?.duplicatePidNumber > 1,
              "cursor-pointer": item?.userToomics?.userToomicsId,
            })}
            onClick={() => hanldeClickPID(item?.userToomics?.userToomicsId)}
          >
            {item?.duplicatePidNumber && item?.duplicatePidNumber > 1
              ? `${item?.userToomics?.userToomicsId}(${item?.duplicatePidNumber})`
              : `${item?.userToomics?.userToomicsId}`}
          </div>
        );
      },
    },
    {
      title: "Wallet Creation Date",
      dataIndex: "wallets",
      sortable: false,
      render: (text, item) => {
        if (!item?.wallets?.length) return "-";
        const date: string = item?.wallets[0].createdAt;
        return moment(date).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Sign-up date",
      dataIndex: "createdAt",
      sortable: false,
      render: (text) => {
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Delete Account Date",
      dataIndex: "deletedAt",
      sortable: false,
      render: (text) => {
        return text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-";
      },
    },
    {
      title: "EP Earning",
      dataIndex: "RTEarned",
      sortable: true,
      render: (text) => {
        return (
          <Tooltip
            message={`${formatIntBalance(text as string, 18)} EP`}
            className="whitespace-nowrap"
          >
            <div className="whitespace-nowrap">
              {`${shortenString(formatIntBalance(text as string), 10, true)} EP`}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: "FLKZ Earning",
      dataIndex: "GTEarned",
      sortable: true,
      render: (text) => {
        return (
          <Tooltip
            message={`${formatIntBalance(text as string, 18)} FLKZ`}
            className="whitespace-nowrap"
          >
            <div className="whitespace-nowrap">
              {`${shortenString(formatIntBalance(text as string), 10, true)} FLKZ`}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: "EP Spending",
      dataIndex: "RTSpending",
      sortable: true,
      render: (text) => {
        return (
          <Tooltip
            message={`${formatIntBalance(text as string, 18)} EP`}
            className="whitespace-nowrap"
          >
            <div className="whitespace-nowrap">
              {`${shortenString(formatIntBalance(text as string), 10, true)} EP`}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: "FLKZ Spending",
      dataIndex: "GTSpending",
      sortable: true,
      render: (text) => {
        return (
          <Tooltip
            message={`${formatIntBalance(text as string, 18)} FLKZ`}
            className="whitespace-nowrap"
          >
            <div className="whitespace-nowrap">
              {`${shortenString(formatIntBalance(text as string), 10, true)} FLKZ`}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: "Recent Log-in Date",
      dataIndex: "lastestLogin",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "IP Used for Sign-up",
      dataIndex: "ipSignup",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Detailed Information",
      render: (text, item) => {
        return (
          <Button
            className="btn btn-primary btn-md"
            onClick={() =>
              router.push(
                `/user-management/member-list/member-details?email=${encodeURIComponent(
                  String(item?.email),
                )}&id=${item?.id}`,
              )
            }
          >
            View
          </Button>
        );
      },
    },
    {
      title: "",
      render: (text, item) => {
        return (
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => handleOnEditBtnClicked(item as IPlayer)}
              className="w-5 h-5"
            >
              <EditIcon />
            </button>
            {/* <button
                            type="button"
                            onClick={() => handleOnDeleteBtnClicked(item as IPlayer)}
                            className="w-5 h-5 ml-8 opacity-30"
                        >
                            <DeleteIcon className="icon-fill-dard" />
                        </button> */}
          </div>
        );
      },
    },
  ];

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: memberListFilter.toDate
        ? moment(memberListFilter.toDate).valueOf()
        : moment().valueOf(),
      maxDate: memberListFilter.toDate
        ? moment(memberListFilter.toDate).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [memberListFilter]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(memberListFilter.fromDate).valueOf(),
      minDate: moment(memberListFilter.fromDate).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [memberListFilter]);

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(userActions.setMemberListFilter({ ...memberListFilter, page }));
    },
    [dispatch, memberListFilter],
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(userActions.setMemberListFilter({ ...memberListFilter, size, page }));
    },
    [dispatch, memberListFilter],
  );

  const handleConfirmDeleteUser = useCallback(
    async (user: IPlayer | undefined) => {
      if (!user) return;

      try {
        const res = await userAPI.deleteUser({ id: user.id || "" });
        if ((res as AxiosResponse).status === REQUEST_STATUS.REQUEST_SUCCESS) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "User deleted",
              description: `User ${user.email} is successfully deleted.`,
              type: "success",
            }),
          );
        }
        setTimeout(() => {
          if (
            memberListFilter.page === 1 ||
            new BigNumber(memberListFilter.page || 1)
              .minus(1)
              .times(memberListFilter.size || 1)
              .plus(1)
              .lt(memberListFilter.total || 1)
          ) {
            setTimeStampFetch(Date.now());
          } else {
            dispatch(
              userActions.setMemberListFilter({
                ...memberListFilter,
                page: new BigNumber(memberListFilter.page || 1).minus(1).toNumber() || 1,
              }),
            );
          }
        }, 1000);
      } catch (error) {
        const errorData = (error as AxiosError).response?.data;
        if ((errorData as { type: string })?.type === MSG_ERROR.USER_NOT_EXIST.type) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Delete unsuccessfully",
              description: "This account does not exist.",
              type: "danger",
            }),
          );
        }
      }
    },
    [dispatch, memberListFilter],
  );

  // const handleOnDeleteBtnClicked = useCallback(
  //     (user: IPlayer) => {
  //         dispatch(
  //             modalSliceActions.addToQueue({
  //                 type: "popup/confirm",
  //                 title: "Delete this user",
  //                 content: `Email address: ${shortenString(user.email as string, 30)}`,
  //                 onActionHandler: () => handleConfirmDeleteUser(user),
  //             })
  //         );
  //     },
  //     [dispatch, handleConfirmDeleteUser]
  // );

  const handleOnEditBtnClicked = useCallback(
    (item: IPlayer) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/permission-setting",
          propsState: item,
        }),
      );
    },
    [dispatch],
  );

  const handleSortTable = (field: string) => {
    dispatch(
      userActions.setMemberListFilter({
        ...memberListFilter,
        sortBy: field as TUserSortBy,
        direction:
          memberListFilter.sortBy !== field
            ? memberListFilter.direction
            : memberListFilter.direction === "ASC"
              ? "DESC"
              : "ASC",
      }),
    );
  };

  const fetchUserList = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({
        keyword: memberListFilter.search,
        page: 1,
        take: memberListFilter.size,
        sortBy: memberListFilter.sortBy as TUserSortBy,
        direction: memberListFilter.direction as "ASC" | "DESC",
        filter_type: memberListFilter.user as "all" | "sgt" | "srt" | "sanctions",
        date_type: memberListFilter.date_type as "Signup" | "Login",
        start_date: memberListFilter.fromDate,
        end_date: memberListFilter.toDate,
        search_by: memberListFilter.searchBy,
      });

      const res = await userAPI.getUserList({ ...params });
      return {
        total: Number(res.data.totalRow),
        data: res.data.users.map((item) => {
          switch (memberListFilter.searchBy) {
            case "id":
              return item.email || item.social?.socialId || null;
            case "ref":
              return item.publisherId;
            case "ip":
              return item.ipSignup;
            case "pid":
              return (item.userToomics?.userToomicsId || "").toString() || null;
            default:
              return null;
          }
        }),
        social: memberListFilter.searchBy === "id" && res.data.users.map((item) => item.social),
      };
    } catch (error) {
      return null;
    }
  }, [memberListFilter]);

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IMemberListFilterParams) => {
      dispatch(userActions.setMemberListFilter({ ...memberListFilter, [keyToChange]: value }));
    },
    [memberListFilter, dispatch],
  );

  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof IMemberListFilterParams) => {
      let datePicked = value;
      if (
        (keyToChange === "fromDate" || keyToChange === "toDate") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(
          userActions.setMemberListFilter({
            ...memberListFilter,
            [keyToChange]: datePicked,
          }),
        );
      }
      if (
        (keyToChange === "fromDate" &&
          (!memberListFilter.toDate ||
            moment(datePicked).valueOf() > moment(memberListFilter.toDate).valueOf())) ||
        (keyToChange === "toDate" &&
          moment(datePicked).valueOf() < moment(memberListFilter.fromDate).valueOf())
      )
        dispatch(
          userActions.setMemberListFilter({
            ...memberListFilter,
            fromDate: String(datePicked),
            toDate: String(datePicked),
          }),
        );
    },
    [dispatch, memberListFilter],
  );

  const handleClickSearch = useCallback(async () => {
    try {
      setLoading(true);
      const params = removeEmptyElementFromObj({
        keyword: memberListFilter.search,
        page: 1,
        take: memberListFilter.size,
        sortBy: memberListFilter.sortBy as TUserSortBy,
        direction: memberListFilter.direction as "ASC" | "DESC",
        filter_type: memberListFilter.user as "all" | "sgt" | "srt" | "sanctions",
        date_type: memberListFilter.date_type as "Signup" | "Login",
        start_date: memberListFilter.fromDate,
        end_date: memberListFilter.toDate,
        search_by: memberListFilter.searchBy,
      });
      const res = await userAPI.getUserList({ ...params });
      setLoading(false);
      if (!res) return;
      const { users, page, size, totalRow, totalPage, totalUsers } = res.data;
      setUsers(users);
      setTotal(totalUsers || 0);
      dispatch(
        userActions.setMemberListFilter({
          ...memberListFilter,
          page,
          size,
          total: Number(totalRow),
          totalPage,
        }),
      );
    } catch (error) {
      return;
    }
  }, [dispatch, memberListFilter]);

  const handleClickUserNotification = useCallback(async () => {
    setLoading(true);
    const params = removeEmptyElementFromObj({
      keyword: memberListFilter.search,
      page: memberListFilter.page,
      take: memberListFilter.size,
      sortBy: memberListFilter.sortBy as TUserSortBy,
      direction: memberListFilter.direction as "ASC" | "DESC",
      filter_type: memberListFilter.user as "all" | "sgt" | "srt" | "sanctions",
      date_type: memberListFilter.date_type as "Signup" | "Login",
      start_date: memberListFilter.fromDate,
      end_date: memberListFilter.toDate,
      search_by: memberListFilter.searchBy,
    });
    localStorage.setItem("paramsList", JSON.stringify(params));
    await dispatch(adminNotificationsAsyncActions.fetchListUserId(params));
    dispatch(adminNotificationsActions.resetBodyDetail());
    router.push("/customer-service/notifications/individual-registration");
  }, [router, memberListFilter, dispatch]);

  const hanldeClickPID = useCallback(
    async (pid: string | number | undefined) => {
      if (!pid) return;
      setLoading(true);
      const params = removeEmptyElementFromObj({
        keyword: pid,
        page: 1,
        take: memberListFilter.size,
        sortBy: memberListFilter.sortBy as TUserSortBy,
        direction: memberListFilter.direction as "ASC" | "DESC",
        filter_type: memberListFilter.user as "all" | "sgt" | "srt" | "sanctions",
        date_type: memberListFilter.date_type as "Signup" | "Login",
        start_date: memberListFilter.fromDate,
        end_date: memberListFilter.toDate,
        search_by: "pid",
      });
      const res = await userAPI.getUserList({ ...params });
      setLoading(false);
      if (!res) return;
      const { users, page, size, totalRow, totalPage, totalUsers } = res.data;
      setUsers(users);
      setTotal(totalUsers || 0);
      dispatch(
        userActions.setMemberListFilter({
          ...memberListFilter,
          page,
          size,
          total: Number(totalRow),
          totalPage,
          searchBy: "pid",
          search: pid as string,
        }),
      );
    },
    [dispatch, memberListFilter],
  );

  const handleClickFilterDuplicatePID = useCallback(async () => {
    setLoading(true);
    const params = removeEmptyElementFromObj({
      keyword: "",
      page: 1,
      take: memberListFilter.size,
      sortBy: memberListFilter.sortBy as TUserSortBy,
      direction: memberListFilter.direction as "ASC" | "DESC",
      filter_type: memberListFilter.user as "all" | "sgt" | "srt" | "sanctions",
      date_type: memberListFilter.date_type as "Signup" | "Login",
      start_date: memberListFilter.fromDate,
      end_date: memberListFilter.toDate,
      search_by: "duplicate-pid",
    });
    const res = await userAPI.getUserList({ ...params });
    setLoading(false);
    if (!res) return;
    const { users, page, size, totalRow, totalPage, totalUsers } = res.data;
    setUsers(users);
    setTotal(totalUsers || 0);
    dispatch(
      userActions.setMemberListFilter({
        ...memberListFilter,
        page,
        size,
        total: Number(totalRow),
        totalPage,
        searchBy: "duplicate-pid",
        search: "",
      }),
    );
  }, [dispatch, memberListFilter]);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const params = removeEmptyElementFromObj({
          keyword: memberListFilter.search,
          page: memberListFilter.page,
          take: memberListFilter.size,
          sortBy: memberListFilter.sortBy as TUserSortBy,
          direction: memberListFilter.direction as "ASC" | "DESC",
          filter_type: memberListFilter.user as "all" | "sgt" | "srt" | "sanctions",
          date_type: memberListFilter.date_type as "Signup" | "Login",
          start_date: memberListFilter.fromDate,
          end_date: memberListFilter.toDate,
          search_by: memberListFilter.searchBy,
        });
        const res = await userAPI.getUserList({ ...params });
        setLoading(false);
        if (!res) return;
        const { users, page, size, totalRow, totalPage, totalUsers } = res.data;
        setUsers(users);
        setTotal(totalUsers || 0);
        dispatch(
          userActions.setMemberListFilter({
            ...memberListFilter,
            page,
            size,
            total: Number(totalRow),
            totalPage,
          }),
        );
      } catch (error) {
        return;
      }
    })();
  }, [
    memberListFilter.page,
    memberListFilter.size,
    memberListFilter.sortBy,
    memberListFilter.direction,
    timeStampFetch,
  ]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} User Management {">"} Member list
      </div>
      <div className="flex flex-col gap-5 border-t">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">User List</p>
        <div className="pl-[15px] left-0 gap-2 flex flex-rows text-[15px]">
          <div className="font-medium">Total Users:</div>
          <div>{total}</div>
        </div>
        <div className="px-[15px] grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_0.5fr] gap-5">
          <SelectBox
            defaultValue={memberListFilter.user}
            options={listTypeUser}
            onChange={(value) => handleChangeFilters(value, "user")}
            customClassName="text-[14px]"
          />
          <SelectBox
            defaultValue={memberListFilter.date_type}
            options={listTypeDate}
            onChange={(value) => handleChangeFilters(value, "date_type")}
            customClassName="text-[14px]"
          />
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
            value={memberListFilter.fromDate}
            min={fromDatePicker.minDate}
            max={fromDatePicker.maxDate}
            onChange={(e) => handleChangeFilters(e.target.value, "fromDate")}
            onBlur={(e) => {
              handleBlurInput(e.target.value, "fromDate");
            }}
            placeholder="From"
            required={true}
          />
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
            value={memberListFilter.toDate}
            min={toDatePicker.minDate}
            max={toDatePicker.maxDate}
            onChange={(e) => handleChangeFilters(e.target.value, "toDate")}
            onBlur={(e) => {
              handleBlurInput(e.target.value, "toDate");
            }}
            placeholder={memberListFilter.fromDate ? "" : "To"}
            required={true}
          />
          <SelectBox
            defaultValue={memberListFilter.searchBy}
            options={listSearchBy}
            onChange={(value) => handleChangeFilters(value, "searchBy")}
            customClassName="text-[14px]"
          />
          <SearchTerm
            handleChangeInput={(value) => handleChangeFilters(value, "search")}
            filters={memberListFilter}
            callbackApi={fetchUserList}
            placeHolder={memberListFilter.searchBy.toUpperCase()}
            defaultValue={memberListFilter.search}
            handleEnterSearch={handleClickSearch}
          />
          <Button className="btn btn-primary btn-md" onClick={handleClickSearch}>
            Search
          </Button>
        </div>
      </div>
      <div className="col-span-1 border-t relative">
        <div className="absolute right-0 top-[10px] gap-3 flex flex-row items-center justify-center">
          <Button
            onClick={handleClickFilterDuplicatePID}
            className="btn-primary px-[12px] py-[10px] rounded-[5px]"
          >
            Filter Duplicate PID
          </Button>
          <Button
            onClick={handleClickUserNotification}
            className="btn-primary px-[12px] py-[10px] rounded-[5px]"
          >
            User Notifications
          </Button>
        </div>
        <Table
          displayTotal
          columns={columns}
          data={users}
          isQuery={!!memberListFilter.search}
          textNoDataSearch="No user account found for this search"
          handleChangePage={handleChangePage}
          filter={memberListFilter}
          handleChangeItemPerPage={handleChangeItemPerPage}
          handleSort={handleSortTable}
          customDisplayData="flex flex-row items-center justify-start"
          isBorderForNo={false}
          isRevertIndexNumber={true}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default MemberList;
