import {
  adminNotificationsActions,
  adminNotificationsAsyncActions,
} from "@/app/features/customerService/notifications/notificationsSlice";
import useUser from "@/app/features/user/useUser";
import { formatDate, formatDateByTimestamp } from "@/app/utils/formatDate";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import userAPI, { TUserManagement } from "../../../features/user/userAPI";
import {
  IMemberListFilterParams,
  initialStateUsers,
  IPlayer,
  userActions,
} from "../../../features/user/userSlice";
import { useAppDispatch } from "../../../hooks/common";
import { removeEmptyElementFromObj } from "../../../utils/utils";
import { Button } from "../../bases/Button";
import CustomTable, { CustomTableColumnDef } from "../../commons/CustomTable";
import SearchFilter from "./SearchFilter";
import { listLoginSNS } from "@/app/constants/social";

const MemberList = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { memberListFilter } = useUser();

  const [users, setUsers] = useState<IPlayer[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [totalGeneral, setTotalGeneral] = useState<number>(0);
  const [totalDeleted, setTotalDeleted] = useState<number>(0);
  const [totalRestricted, setTotalRestricted] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [isFirstMount, setIsFirstMount] = useState<boolean>(true);

  const defaultFilter = initialStateUsers.memberListFilter;

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(userActions.setMemberListFilter({ ...memberListFilter, page }));
    },
    [dispatch, memberListFilter],
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      const parsedSize = Number(size);
      localStorage.setItem("memberListPageSize", parsedSize.toString());
      dispatch(userActions.setMemberListFilter({ ...memberListFilter, size: parsedSize, page }));
    },
    [dispatch, memberListFilter],
  );

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IMemberListFilterParams) => {
      dispatch(userActions.setMemberListFilter({ ...memberListFilter, [keyToChange]: value }));
    },
    [memberListFilter, dispatch],
  );

  const handleClickSearch = useCallback(async () => {
    try {
      setLoading(true);
      const params = removeEmptyElementFromObj({
        search: memberListFilter.search,
        page: memberListFilter.page,
        limit: memberListFilter.size,

        userType: memberListFilter.user === "all" ? "" : memberListFilter.user,
        platform: memberListFilter.platform === "all" ? "" : memberListFilter.platform,
        dateFieldFilter: memberListFilter.date_type === "all" ? "" : memberListFilter.date_type,
        dateFieldFilterStart: memberListFilter.fromDate,
        dateFieldFilterEnd: memberListFilter.toDate,
        inputFieldFilter: memberListFilter.searchBy,
      });
      const res = await userAPI.getUserList({ ...params });
      setLoading(false);
      if (!res) return;
      const { total, totalPages, limit, data, deletedCount, restrictedCount, generalCount } =
        res.data.data;
      setUsers(data);
      setTotal(total || 0);
      setTotalGeneral(generalCount || 0);
      setTotalDeleted(deletedCount || 0);
      setTotalRestricted(restrictedCount || 0);
      dispatch(
        userActions.setMemberListFilter({
          ...memberListFilter,
          page: 1,
          size: Number(limit) || memberListFilter.size,
          total,
          totalPage: totalPages,
          deletedCount,
          restrictedCount,
          generalCount,
        }),
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch, memberListFilter]);

  const navigateToUserDetail = (item: IPlayer) => {
    router.push(
      `/user-management/member-list/member-details?email=${encodeURIComponent(
        String(item?.email),
      )}&id=${item?.id}`,
    );
  };

  // Reset to default filter on mount and fetch data
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        // Reset filter to default on component mount, but keep the size (limit) from localStorage
        const savedSize = localStorage.getItem("memberListPageSize");
        const size = savedSize ? parseInt(savedSize) : defaultFilter.size;
        const resetFilter = { ...defaultFilter, size };
        dispatch(userActions.setMemberListFilter(resetFilter));

        const params = removeEmptyElementFromObj({
          search: resetFilter.search,
          page: resetFilter.page,
          limit: resetFilter.size,

          userType: resetFilter.user === "all" ? "" : resetFilter.user,
          platform: resetFilter.platform === "all" ? "" : resetFilter.platform,
          dateFieldFilter: resetFilter.date_type === "all" ? "" : resetFilter.date_type,
          dateFieldFilterStart: resetFilter.fromDate,
          dateFieldFilterEnd: resetFilter.toDate,
          inputFieldFilter: resetFilter.searchBy,
        });
        const res = await userAPI.getUserList({ ...params });
        if (!res) return;
        const {
          total,
          totalPages,
          currentPage,
          limit,
          data,
          deletedCount,
          restrictedCount,
          generalCount,
        } = res.data.data;
        setUsers(data);
        setTotal(total || 0);
        setTotalGeneral(generalCount || 0);
        setTotalDeleted(deletedCount || 0);
        setTotalRestricted(restrictedCount || 0);
        dispatch(
          userActions.setMemberListFilter({
            ...resetFilter,
            page: Math.max(1, Number(currentPage) || 1),
            size: Number(limit) || resetFilter.size,
            total,
            totalPage: totalPages,
            deletedCount,
            restrictedCount,
            generalCount,
          }),
        );
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
        setIsFirstMount(false); // Mark that first mount is complete
      }
    })();
  }, []);

  // Handle pagination changes (skip on first mount)
  useEffect(() => {
    if (isFirstMount) return; // Skip on first mount

    (async () => {
      try {
        setLoading(true);
        const params = removeEmptyElementFromObj({
          search: memberListFilter.search,
          page: memberListFilter.page,
          limit: memberListFilter.size,

          userType: memberListFilter.user === "all" ? "" : memberListFilter.user,
          platform: memberListFilter.platform === "all" ? "" : memberListFilter.platform,
          dateFieldFilter: memberListFilter.date_type === "all" ? "" : memberListFilter.date_type,
          dateFieldFilterStart: memberListFilter.fromDate,
          dateFieldFilterEnd: memberListFilter.toDate,
          inputFieldFilter: memberListFilter.searchBy,
        });
        const res = await userAPI.getUserList({ ...params });
        if (!res) return;
        const {
          total,
          totalPages,
          currentPage,
          limit,
          data,
          deletedCount,
          restrictedCount,
          generalCount,
        } = res.data.data;
        setUsers(data);
        setTotal(total || 0);
        setTotalGeneral(generalCount || 0);
        setTotalDeleted(deletedCount || 0);
        setTotalRestricted(restrictedCount || 0);
        dispatch(
          userActions.setMemberListFilter({
            ...memberListFilter,
            page: Math.max(1, Number(currentPage) || Number(memberListFilter.page) || 1),
            size: Number(limit) || Number(memberListFilter.size),
            total,
            totalPage: totalPages,
            deletedCount,
            restrictedCount,
            generalCount,
          }),
        );
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    })();
  }, [memberListFilter.size, memberListFilter.page, dispatch]);

  const TOTAL_TRANSACTION_COLUMNS: CustomTableColumnDef<TUserManagement>[] = [
    {
      field: "id",
      headerName: "No",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "userType",
      headerName: "User Type",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      render(rowItem) {
        return rowItem.userType === "general"
          ? "General"
          : rowItem.userType === "deleted"
            ? "Deleted"
            : "Restricted";
      },
    },
    {
      field: "initialRef",
      headerName: "REF",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "platform",
      headerName: "Platform",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      render(rowItem) {
        if (!rowItem.platform) return "";
        return rowItem.platform === "pc" ? "PC" : rowItem.platform === "mobile" ? "Mobile" : "All";
      },
    },
    {
      field: "email",
      headerName: "ID",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      render(rowItem) {
        const loginMethodIcons =
          rowItem.loginMethods?.map((method, index) => {
            const socialInfo = listLoginSNS.find((ele) => ele.type === method);
            if (!socialInfo) return null;

            return socialInfo ? (
              <div
                key={`${method}-${index}`}
                className={socialInfo.class.replace("{classNames}", "flex-shrink-0")}
              >
                {socialInfo.icon}
              </div>
            ) : null;
          }) ?? [];

        return (
          <div className="flex flex-row items-center gap-[5px]">
            {loginMethodIcons.length > 0 && (
              <div className="flex items-center gap-[5px]">{loginMethodIcons}</div>
            )}
            <div>{rowItem.email}</div>
          </div>
        );
      },
    },
    {
      field: "",
      headerName: "Access",
      colSpan: 8,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Sign-up Date",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return value ? formatDate(value as string) : "";
      },
    },
    {
      field: "signUpIp",
      headerName: "Sign-up IP",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "isAdultVerifiedAt",
      headerName: "Verification Date",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        if (!rowItem.isAdultVerifiedAt) return "";
        return formatDateByTimestamp(
          Number(rowItem.isAdultVerifiedAt) / 1000,
          "YYYY/MM/DD hh:mm A",
        );
      },
    },
    {
      field: "isAdultVerifiedIp",
      headerName: "Verification IP",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "latestSession.lastUpdateTimestamp",
      headerName: "Recent Sign-in Date",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        if (!rowItem.latestSession?.lastUpdateTimestamp) return "";

        // Convert milliseconds to seconds for formatDateByTimestamp
        const timestampInSeconds = Number(rowItem.latestSession.lastUpdateTimestamp) / 1000;
        return formatDateByTimestamp(timestampInSeconds, "YYYY/MM/DD hh:mm A");
      },
    },
    {
      field: "latestSession.ipAddress",
      headerName: "Recent IP",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        if (!rowItem.latestSession?.ipAddress) return "";
        return rowItem.latestSession.ipAddress;
      },
    },
    {
      field: "deletedAt",
      headerName: "Deleted Date",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      classNameCell: "!min-w-[110px]",
      render(rowItem) {
        if (!rowItem.deletedAt) return "";
        return formatDate(String(rowItem.deletedAt), "YYYY-MM-DD HH:mm:ss A");
      },
    },
    {
      field: "activeSanction",
      headerName: "Restricted Date",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        if (!rowItem.activeSanction?.createdAt) return "";
        return formatDate(rowItem.activeSanction.createdAt);
      },
    },
    {
      field: "purchasesCount",
      headerName: "Purchases",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Detailed Information",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      render(rowItem) {
        return (
          <Button
            className="btn btn-md btn-primary w-full"
            onClick={navigateToUserDetail.bind(null, rowItem)}
          >
            View
          </Button>
        );
      },
    },
  ];

  const handleClickUserNotification = useCallback(async () => {
    setLoading(true);
    const params = removeEmptyElementFromObj({
      search: memberListFilter.search,
      page: memberListFilter.page,
      limit: memberListFilter.size,
      userType: memberListFilter.user === "all" ? "" : memberListFilter.user,
      platform: memberListFilter.platform === "all" ? "" : memberListFilter.platform,
      dateFieldFilter: memberListFilter.date_type === "all" ? "" : memberListFilter.date_type,
      dateFieldFilterStart: memberListFilter.fromDate,
      dateFieldFilterEnd: memberListFilter.toDate,
      inputFieldFilter: memberListFilter.searchBy,
    });
    localStorage.setItem("paramsList", JSON.stringify(params));
    await dispatch(adminNotificationsAsyncActions.fetchListUserId(params));
    // Reset all notification state to ensure clean slate for new notification
    dispatch(adminNotificationsActions.resetBodyDetail());
    dispatch(adminNotificationsActions.resetNotificationsDetail());
    router.push("/customer-service/notifications/individual-registration");
  }, [router, memberListFilter, dispatch]);

  return (
    <div className="h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} User Management {">"} Member list
      </div>
      <div className="flex flex-col gap-5 border-t mt-3 pt-3">
        <p className="font-bold text-[#171717]/90 w-full text-[18px]">User List</p>
        {/* <div className="pl-[15px] left-0 gap-2 flex flex-rows text-[15px]">
          <div className="font-medium">Total Users:</div>
          <div>{total}</div>
        </div> */}
        <SearchFilter
          filter={memberListFilter}
          onChangeFilters={handleChangeFilters}
          onSearch={handleClickSearch}
        />
      </div>
      <div className="mt-10">
        <div className="flex flex-row justify-between items-center mb-3">
          <div className="mb-3">
            Total : {total} ㅣ 일반회원 {totalGeneral} / 탈퇴회원 {totalDeleted} / 제재회원{" "}
            {totalRestricted}
          </div>
          <Button className="btn btn-primary btn-md" onClick={handleClickUserNotification}>
            User Notifications
          </Button>
        </div>
        <CustomTable
          columns={TOTAL_TRANSACTION_COLUMNS}
          rows={users}
          hoverLineTable
          loading={loading}
          showPagination
          filter={memberListFilter}
          handleChangePage={handleChangePage}
          handleChangeItemPerPage={handleChangeItemPerPage}
        />
      </div>
    </div>
  );
};

export default MemberList;
