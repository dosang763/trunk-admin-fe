import { useCallback, useEffect } from "react";
import { IPlayer } from "../../../user/userSlice";
import { useAppDispatch } from "../../../../hooks/common";

import Table, { IColumn } from "../../../../components/commons/Table";
import SearchFilter from "./SearchFilter";
import { formatDate } from "@/app/utils/formatDate";
import AppTextWithTooltip from "@/app/components/bases/AppTextWithTooltip";
import { Button } from "@/app/components/bases/Button";
import { useRouter } from "next/router";
import useDeleteAccount from "../useDeleteAccount";
import { listLoginSNS } from "@/app/constants/social";

const DELETE_ACCOUNT_PAGE_SIZE_KEY = "delete_account_size";

const DeleteAccountsComponent = () => {
  const router = useRouter();
  const {
    isLoading,
    memberList,
    memberListFilter,
    fetchUserListByDeleteAccount,
    updateMemberListFilter,
    resetMemberListFilter,
  } = useDeleteAccount();
  const dispatch = useAppDispatch();
  const columns: IColumn<IPlayer>[] = [
    {
      title: "Submitted Date",
      dataIndex: "deletedAt",
      sortable: false,
      customClassTd: "text-center",

      render: (text) => {
        if (!text) return "-";
        return formatDate(String(text), "YYYY-MM-DD HH:mm:ss");
      },
    },
    // {
    //   title: "Comment",
    //   dataIndex: "comment",
    //   sortable: false,
    //   customClassTd: "text-center",
    //   customWrapper: "flex justify-center",
    //   render: (text, item) => {
    //     return <AppTextWithTooltip text={"-"}>{"-"}</AppTextWithTooltip>;
    //   },
    // },
    {
      title: "ID",
      dataIndex: "email",
      sortable: false,
      customClassTd: "text-center",
      width: "16vw",
      render: (text, item) => {
        return (
          <div className="flex flex-row justify-center items-center gap-2">
            <div className="w-[27px] h-[27px]">
              {item?.signUpMethod && (
                <div className={listLoginSNS.find((ele) => ele.type === item.signUpMethod)?.class}>
                  {listLoginSNS.find((ele) => ele.type === item.signUpMethod)?.icon}
                </div>
              )}
            </div>
            <AppTextWithTooltip text={item?.email}>{item?.email}</AppTextWithTooltip>
          </div>
        );
      },
    },
    {
      title: "User Information",
      render: (text, item) => {
        return (
          <div className="flex justify-center">
            <Button
              className="btn btn-primary btn-md"
              onClick={() =>
                router.push(
                  `/user-management/member-list/member-details?email=${item?.email}&id=${item?.id}`
                )
              }
            >
              View
            </Button>
          </div>
        );
      },
    },
  ];

  const handleChangePage = useCallback(
    (page: number) => {
      updateMemberListFilter({ page });
      fetchUserListByDeleteAccount({ page });
    },
    [fetchUserListByDeleteAccount, updateMemberListFilter]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      localStorage.setItem(DELETE_ACCOUNT_PAGE_SIZE_KEY, size.toString());
      updateMemberListFilter({ size, page });
      fetchUserListByDeleteAccount({ limit: size, page });
    },
    [fetchUserListByDeleteAccount, updateMemberListFilter, DELETE_ACCOUNT_PAGE_SIZE_KEY]
  );

  useEffect(() => {
    const savedSize = localStorage.getItem(DELETE_ACCOUNT_PAGE_SIZE_KEY);
    if (savedSize) {
      updateMemberListFilter({ size: Number(savedSize) });
    }
  }, []);
  useEffect(() => {
    fetchUserListByDeleteAccount();
  }, []);

  return (
    <div className="h-full pb-7">
      <div className="grid grid-cols-none grid-rows-[80px_110px_1fr] h-full pb-7 px-9 mt-3">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3">
          Admin {">"} Customer Service {">"} Delete Account
        </div>
        <SearchFilter />
        <div className="col-span-1 border-t">
          <Table
            displayTotal
            columns={columns}
            data={memberList}
            textNoDataSearch="No user account found for this search"
            handleChangePage={handleChangePage}
            filter={{ ...memberListFilter }}
            handleChangeItemPerPage={handleChangeItemPerPage}
            isDisplayHeaderCenter={true}
            isBorderForNo={false}
            isRevertIndexNumber={true}
            loading={isLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default DeleteAccountsComponent;
