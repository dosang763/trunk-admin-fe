import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { ILegal } from "../../legal/type";
import { useProfileUser } from "@/app/hooks/useProfileUser";
import Table, { IColumn } from "@/app/components/commons/Table";
import { modalSliceActions } from "@/app/features/modal/modal";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import { capitalizeFirstLetter } from "@/app/utils/utils";
import { Button } from "@/app/components/bases/Button";
import useLegal from "../../legal/useLegal";
import { LEGAL_TYPE, STATUS } from "@/app/utils/enum";

const CookieSettingsComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    legalList,
    loading,
    fetchLegalList,
    deleteMultiLegal,
    updateStatusLegal,
    legalFilter,
    legalFilterPage,
    updateFilter,
  } = useLegal();
  const { username } = useProfileUser();
  const [listActiveCheckbox, setListActiveCheckbox] = useState<number[]>([]);

  const handleRedirectToDetailsPage = useCallback(
    (id: number | undefined) => {
      router.push(`/customer-service/cookie-settings/detail?cookieSettingsId=${id}`);
    },
    [router]
  );
  const handleConfirmedDelete = useCallback(async () => {
    deleteMultiLegal({ ids: listActiveCheckbox }).finally(() => {
      fetchLegalList({
        type: LEGAL_TYPE.COOKIE_SETTINGS,
      });
    });
  }, [deleteMultiLegal, fetchLegalList, listActiveCheckbox]);
  const handleClickDelete = useCallback(async () => {
    if (!listActiveCheckbox.length) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete failed",
          description: "Delete unsuccessfully",
          type: "danger",
        })
      );
      return;
    }
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        content: "Are you sure you want to delete this record?",
        onActionHandler: () => handleConfirmedDelete(),
        confirmText: "Delete",
        cancelText: "Cancel",
        customClassnameContent: "font-bold text-[#171717]",
      })
    );
  }, [dispatch, handleConfirmedDelete, listActiveCheckbox.length]);
  const handleClickPreview = useCallback(
    (dataEditor?: string, title?: string) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/preview-notification-modal",
          propsState: {
            description: dataEditor,
            title,
          },
        })
      );
    },
    [dispatch]
  );
  const handleConfirmedToggleStatus = useCallback(
    async (item?: ILegal) => {
      if (!item) return;
      updateStatusLegal({
        id: item.id,
        status: item.status === STATUS.ACTIVE ? STATUS.INACTIVE : STATUS.ACTIVE,
      }).finally(() => {
        fetchLegalList({
          type: LEGAL_TYPE.COOKIE_SETTINGS,
        });
      });
    },
    [updateStatusLegal, fetchLegalList]
  );
  const handleClickToggleStatus = useCallback(
    async (item?: ILegal) => {
      if (!item) return;
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: `Would you like to change the status to ${
            item.status === "active" ? "Inactive" : "Active"
          }?`,
          onActionHandler: () => handleConfirmedToggleStatus(item),
          confirmText: "Yes",
          cancelText: "No",
          customClassnameContent: "font-bold text-[#171717]",
        })
      );
    },
    [dispatch, handleConfirmedToggleStatus]
  );
  const columns: IColumn<ILegal>[] = [
    {
      title: "Title",
      dataIndex: "title",
      customHeaderTable: "max-w-[50%]",
      customWrapper: "flex justify-center",
      render: (text, item) => {
        if (!text) return "-";
        return (
          <div
            title={text?.toString()}
            className="text-sky-600 cursor-pointer text-ellipsis overflow-hidden whitespace-nowrap max-w-[20vw]"
            onClick={() => handleRedirectToDetailsPage(item?.id)}
          >
            {text as string}
          </div>
        );
      },
    },
    {
      title: "Unique Identifier Name",
      dataIndex: "name",
      customHeaderTable: "max-w-[50%]",
      customWrapper: "flex justify-center",
      render: (text) => {
        if (!text) return "-";
        return (
          <div
            title={text?.toString()}
            className="text-ellipsis overflow-hidden whitespace-nowrap max-w-[15vw]"
          >
            {text as string}
          </div>
        );
      },
    },
    {
      title: "Name",
      dataIndex: "name",
      render: (_, item) => {
        if (!item?.admin.username) return "-";
        return <>{item?.admin.username}</>;
      },
    },
    {
      title: "Registered Date",
      dataIndex: "createdAt",
      render: (text) => {
        if (!text) return "-";
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "View",
      render: (text, item) => {
        return (
          <Button
            className="btn btn-primary btn-md px-6 bg-white text-[#000000] border-2 hover:bg-[#ebf5f4]"
            onClick={() => handleClickPreview(item?.content, item?.title)}
          >
            Preview
          </Button>
        );
      },
    },
    {
      title: "Edit",
      render: (_text, item) => {
        return (
          <Button
            className="btn btn-primary btn-md px-6 bg-white text-[#000000] border-2 hover:bg-[#ebf5f4]"
            onClick={() =>
              router.push({
                pathname: "/customer-service/cookie-settings/edit",
                query: { cookieSettingsId: item?.id },
              })
            }
          >
            Edit
          </Button>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (text, item) => {
        if (!text) return;
        return (
          <div
            className={classNames(
              "flex justify-center items-center btn-primary btn-md w-[90px] cursor-pointer",
              {
                "bg-sky-600 hover:bg-[#57a0f2]": text === "inactive",
              }
            )}
            onClick={() => handleClickToggleStatus(item)}
          >
            {capitalizeFirstLetter(String(text))}
          </div>
        );
      },
    },
  ];
  const handleChecked = useCallback(
    (listChecked: boolean[]) => {
      const listIdActive: number[] = [];
      listChecked.map((item, index) => {
        if (item === true) {
          listIdActive.push(legalList[index].id);
        }
        return;
      });
      setListActiveCheckbox(listIdActive);
    },
    [legalList]
  );
  const handleChangeItemPerPage = useCallback(
    (limit: number) => {
      localStorage.setItem("privacyPolicyPageSize", limit.toString());
      updateFilter({ limit, page: 1 });
      fetchLegalList({
        limit,
        page: 1,
        type: LEGAL_TYPE.COOKIE_SETTINGS,
      });
    },
    [fetchLegalList]
  );
  const handleChangePage = useCallback(
    (page: number) => {
      updateFilter({ page });
      fetchLegalList({
        page,
        type: LEGAL_TYPE.COOKIE_SETTINGS,
      });
    },
    [fetchLegalList]
  );

  useEffect(() => {
    const savedPageSize = localStorage.getItem("cookieSettingsPageSize");
    if (savedPageSize) {
      fetchLegalList({
        limit: Number(savedPageSize),
        page: 1,
        type: LEGAL_TYPE.COOKIE_SETTINGS,
      });
    } else {
      fetchLegalList({
        type: LEGAL_TYPE.COOKIE_SETTINGS,
      });
    }
  }, []);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Customer Service {">"} Cookie Settings
      </div>
      <div className="relative flex flex-col border-t gap-5 pl-6 pt-3">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">Cookie Settings</p>
        <div className="relative gap-6 flex flex-row pl-6">
          <div className="active-route" />
          <p className="font-medium text-[#171717]/90 w-full text-[14px]">List</p>
        </div>
      </div>
      <div className="col-span-1 border-t">
        <Table
          displayCheckbox
          isRevertIndexNumber
          columns={columns}
          data={legalList}
          isDisplayHeaderCenter
          customDisplayData="flex flex-row items-center justify-center"
          handleChecked={handleChecked}
          showPagination
          loading={loading}
          handleChangeItemPerPage={handleChangeItemPerPage}
          handleChangePage={handleChangePage}
          filter={{
            page: legalFilter.page,
            size: legalFilter.limit,
            total: legalFilterPage.total,
            totalPage: legalFilterPage.totalPages,
          }}
        />
        <div className="flex flex-row justify-start items-center gap-3">
          <Button
            className="btn btn-primary btn-md px-6 bg-sky-600 hover:bg-[#57a0f2]"
            onClick={() => router.push("/customer-service/cookie-settings/publish")}
          >
            Publish
          </Button>
          <Button
            className="btn btn-primary btn-md px-6"
            onClick={handleClickDelete}
            disabled={!listActiveCheckbox.length}
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CookieSettingsComponent;
