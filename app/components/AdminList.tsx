import { AxiosError, AxiosResponse } from "axios";
import BigNumber from "bignumber.js";
import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { DEFAULT_PAGE_LIMIT } from "../constants/constant";
import adminAPI, { REQUEST_STATUS } from "../features/admin/adminAPI";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../hooks/common";
import { shortenString } from "../utils/format";
import { removeEmptyElementFromObj } from "../utils/utils";
import { MSG_ERROR } from "../utils/validation";
import { Button } from "./bases/Button";
import Tooltip from "./bases/Tooltip";
import SearchBar from "./commons/SearchBar";
import Table, { IColumn } from "./commons/Table";
import DeleteIcon from "./icons/DeleteIcon";
import PlusIconWhite from "./icons/PlusIconWhite";
import { rolesOption } from "./modals/CreateAdminAccountModal";
import { TAdmin } from "../shared/types/adminManagement.type";
import { STATUS } from "../utils/enum";
import useAuth from "../features/auth/hooks/useAuth";

const searchField = [
  {
    label: "Username",
    key: "username",
  },
  {
    label: "Email address",
    key: "email",
  },
];

const AdminList = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const [admins, setAdmins] = useState<TAdmin[]>([]);
  const [search, setSearch] = useState<string>("");
  const { isSupperAdmin } = useAuth();

  const [filters, setFilters] = useState({
    page: 1,
    size: (() => {
      const savedPageSize = localStorage.getItem("adminListPageSize");
      return savedPageSize ? parseInt(savedPageSize, 10) : DEFAULT_PAGE_LIMIT;
    })(),
    total: 0,
  });
  const [timeStampFetch, setTimeStampFetch] = useState<number>();

  const columns: IColumn<TAdmin>[] = [
    {
      title: "Username",
      dataIndex: "username",
      sortable: false,
      render: (text) => {
        return <pre className="font-primary">{text as string}</pre>;
      },
    },
    {
      title: "Email address",
      dataIndex: "email",
      sortable: false,
      render: (text) => {
        return (
          <Tooltip message={text as string} position="left">
            {shortenString(text as string, 30)}
          </Tooltip>
        );
      },
    },
    {
      title: "Role",
      dataIndex: "role",
      sortable: false,
      render: (text) => {
        const role = rolesOption.find((item) => item.value === text);
        return role?.label || "";
      },
    },
    {
      title: "Created date",
      dataIndex: "createdAt",
      sortable: false,
      render: (text) => {
        return moment(String(text)).format("MM/DD/YYYY");
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      sortable: false,
      render: (value) => {
        return (
          <div
            className={classNames(
              "w-20 rounded-lg text-sm py-1 text-center",
              (value as STATUS) === STATUS.ACTIVE
                ? "text-[#27AE60]/90 bg-[#27AE60]/10"
                : "text-[rgba(23,23,23,0.3)] bg-[rgba(23,23,23,0.03)]"
            )}
          >
            {(value as STATUS) === STATUS.ACTIVE ? "Active" : "Inactive"}
          </div>
        );
      },
    },
    {
      title: "",
      render: (_, item) => {
        if (!isSupperAdmin) return null;
        return (
          <div className="flex items-center gap-3">
            <Button
              className="btn btn-primary px-3 py-[10px] rounded-lg min-h-[40px] text-sm"
              onClick={() => handleClickMenuManagement(item?.id, item?.role)}
            >
              Menu Management
            </Button>
            <button
              type="button"
              onClick={() => handleOnOpenModalDeleteAdmin(item as TAdmin)}
              className="w-5 h-5 opacity-30"
            >
              <DeleteIcon className="icon-fill-dard" />
            </button>
          </div>
        );
      },
    },
  ];

  const handleOnDeleteBtnClicked = useCallback(
    async (user: TAdmin | undefined) => {
      if (!user) return;
      try {
        const res = await adminAPI.deleteAdmin({ id: `${user.id}` });
        if ((res as AxiosResponse).status === REQUEST_STATUS.REQUEST_SUCCESS) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Admin deleted",
              description: `Admin ${user.username} is successfully deleted.`,
              type: "success",
            })
          );
        }
        setTimeout(() => {
          if (
            filters.page === 1 ||
            new BigNumber(filters.page || 1)
              .minus(1)
              .times(filters.size || 1)
              .plus(1)
              .lt(filters.total || 1)
          ) {
            setTimeStampFetch(Date.now());
          } else {
            setFilters((pre) => ({
              ...pre,
              page: new BigNumber(filters.page || 1).minus(1).toNumber() || 1,
            }));
          }
        }, 1000);
      } catch (error) {
        const errorData = (error as AxiosError).response?.data;
        if ((errorData as { type: string })?.type === MSG_ERROR.ADMIN_NOT_EXIST.type) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Delete unsuccessfully",
              description: "This account does not exist.",
              type: "danger",
            })
          );
        }
      }
    },
    [dispatch, filters.page, filters.size, filters.total]
  );

  const handleOnOpenModalCreateAdminAccount = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/create-admin-account",
        onActionHandler: () => setTimeStampFetch(Date.now()),
      })
    );
  }, [dispatch]);

  const handleOnOpenModalDeleteAdmin = useCallback(
    (user: TAdmin) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          title: "Delete this admin",
          content: `Email address: ${shortenString(user.email as string, 30)}`,
          onActionHandler: () => handleOnDeleteBtnClicked(user),
        })
      );
    },
    [dispatch, handleOnDeleteBtnClicked]
  );

  const handleChangePage = useCallback(
    (page: number) => {
      setFilters((prevFilter) => {
        return {
          ...prevFilter,
          page,
        };
      });
    },
    [setFilters]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      localStorage.setItem("adminListPageSize", size.toString());
      setFilters((prevFilter) => {
        return {
          ...prevFilter,
          size,
          page,
        };
      });
    },
    [setFilters]
  );

  const handleSubmitQuery = useCallback((keyword: string) => {
    setFilters((prevFilter) => {
      return {
        ...prevFilter,
        page: 1,
      };
    });
    setSearch(keyword);
  }, []);

  const fetchAdminList = async (keyword = "", page = 1, limit?: number) => {
    try {
      const params = removeEmptyElementFromObj({
        keyword,
        page,
        limit,
      });
      const res = await adminAPI.getAdminList({ ...params });
      return {
        total: res.data.data.total,
        data: res.data.data.data,
      };
    } catch {
      return null;
    }
  };

  const handleClickMenuManagement = useCallback(
    (adminId: number | undefined, role: string | undefined) => {
      if (!adminId || !role) return;
      router.push(`/admin-management/admin-list/menu-management?adminId=${adminId}&role=${role}`);
    },
    [router]
  );

  useEffect(() => {
    const savedPageSize = localStorage.getItem("adminListPageSize");
    if (savedPageSize) {
      const pageSize = parseInt(savedPageSize, 10);
      if (pageSize !== filters.size) {
        setFilters((prevFilter) => ({
          ...prevFilter,
          size: pageSize,
          page: 1,
        }));
      }
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetchAdminList(search, filters.page, filters.size);
        if (!res) return;
        const { data, total } = res;
        setAdmins(data);

        setFilters((prevFilter) => {
          return {
            ...prevFilter,
            total,
          };
        });
      } catch {
        return;
      }
    })();
  }, [filters.page, filters.size, search, setFilters, timeStampFetch]);

  return (
    <div className="grid grid-rows-[80px_1fr] h-full pb-7 px-9">
      <div className="text-[28px] mt-5 leading-10 font-bold text-[#171717]/90 self-center">
        Admin Management
      </div>
      <SearchBar
        handleSubmitQuery={handleSubmitQuery}
        callbackApi={fetchAdminList}
        placeHolder="Search admins"
        textNoResult="No admin account found"
        textSearchAll="Press Enter to search all admins"
        filterField={searchField}
      />
      <div className="col-span-2 border-t">
        <Table
          displayTotal
          additionalFilterComponent={
            isSupperAdmin ? (
              <Button
                onClick={handleOnOpenModalCreateAdminAccount}
                className="btn btn-primary px-3 py-[10px] rounded-lg"
              >
                <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
                <div className="text-sm">Create Admin</div>
              </Button>
            ) : null
          }
          columns={columns}
          data={admins}
          displayIndexNumber={false}
          isQuery={!!search}
          textNoDataSearch="No admin account found for this search"
          handleChangePage={handleChangePage}
          filter={filters}
          handleChangeItemPerPage={handleChangeItemPerPage}
          hideGoPageInput
        />
      </div>
    </div>
  );
};

export default AdminList;
