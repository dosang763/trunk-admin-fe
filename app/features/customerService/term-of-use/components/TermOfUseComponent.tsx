import { useAppDispatch } from "@/app/hooks/common";
import classNames from "classnames";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import Table, { IColumn } from "@/app/components/commons/Table";
import { Button } from "@/app/components/bases/Button";
import { capitalizeFirstLetter } from "@/app/utils/utils";
import useModal from "@/app/features/modal/useModal";
import { formatDate } from "@/app/utils/formatDate";
import { LEGAL_TYPE, STATUS } from "@/app/utils/enum";
import { ILegal } from "../../legal/type";
import { legalActions } from "../../legal/legalSlice";
import useLegal from "../../legal/useLegal";

const TermOfUseComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    legalList,
    legalFilter,
    legalFilterPage,
    bUpdating,
    bDeleting,
    loading,
    fetchLegalList,
    updateStatusLegal,
    deleteMultiLegal,
    updateFilter,
  } = useLegal();
  const { openModal } = useModal();
  const [listActiveCheckbox, setListActiveCheckbox] = useState<number[]>([]);

  const handleRedirectToDetailsPage = useCallback(
    (id: number | undefined) => {
      router.push(`/customer-service/term-of-use/details?termId=${id}`);
    },
    [router]
  );
  const handleConfirmDeleteRecord = useCallback(async () => {
    deleteMultiLegal({ ids: listActiveCheckbox }).finally(() => {
      fetchLegalList();
    });
  }, [fetchLegalList, deleteMultiLegal, listActiveCheckbox]);
  const handleClickDelete = useCallback(async () => {
    if (!listActiveCheckbox.length) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete failed",
          description: "Please select record you wanna delete",
          type: "danger",
        })
      );
      return;
    }
    openModal({
      type: "popup/confirm",
      content: "Are you sure you want to delete this record?",
      onActionHandler: () => handleConfirmDeleteRecord(),
      confirmText: "Delete",
      cancelText: "Cancel",
      customClassnameContent: "font-bold text-[#171717]",
    });
  }, [dispatch, handleConfirmDeleteRecord, listActiveCheckbox.length]);
  const handleClickPreview = useCallback(
    (dataEditor?: string, title?: string) => {
      openModal({
        type: "popup/preview-notification-modal",
        propsState: {
          description: dataEditor,
          title,
        },
      });
    },
    [dispatch]
  );
  const handleConfirmToggleStatus = useCallback(
    async (item: ILegal) => {
      updateStatusLegal({
        id: item.id,
        status: item.status === STATUS.ACTIVE ? STATUS.INACTIVE : STATUS.ACTIVE,
      }).finally(() => {
        fetchLegalList();
      });
    },
    [fetchLegalList, updateStatusLegal]
  );
  const handleClickToggleStatus = useCallback(
    async (item?: ILegal) => {
      if (!item) return;
      openModal({
        type: "popup/confirm",
        content: `Would you like to change the status to ${
          item.status === "active" ? "Inactive" : "Active"
        }?`,
        onActionHandler: () => handleConfirmToggleStatus(item),
        confirmText: "Yes",
        cancelText: "No",
        customClassnameContent: "font-bold text-[#171717]",
      });
    },
    [dispatch, handleConfirmToggleStatus]
  );
  const handleChangeItemPerPage = useCallback(
    (limit: number) => {
      localStorage.setItem("termOfUsePageSize", limit.toString());
      updateFilter({ limit, page: 1 });
      fetchLegalList({
        limit,
        page: 1,
      });
    },
    [fetchLegalList]
  );
  const handleChangePage = useCallback(
    (page: number) => {
      updateFilter({ page });
      fetchLegalList({
        page,
      });
    },
    [fetchLegalList]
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
            className="text-sky-600 cursor-pointer text-ellipsis whitespace-nowrap overflow-hidden max-w-[20vw]"
            title={text?.toString()}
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
        if (!item?.admin?.username) return "-";
        return <>{item?.admin?.username}</>;
      },
    },
    {
      title: "Registered Date",
      dataIndex: "createdAt",
      render: (text) => {
        if (!text) return "-";
        return formatDate(String(text), "YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "View",
      render: (_text, item) => {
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
                pathname: "term-of-use/edit",
                query: { termId: item?.id },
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
                "bg-sky-600 hover:bg-[#57a0f2]": text === STATUS.INACTIVE,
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
  useEffect(() => {
    const savedPageSize = localStorage.getItem("termOfUsePageSize");
    if (savedPageSize) {
      updateFilter({ limit: Number(savedPageSize) });
      fetchLegalList({
        limit: Number(savedPageSize),
        page: 1,
        type: LEGAL_TYPE.TERM_OF_USE,
      });
    } else {
      fetchLegalList({
        type: LEGAL_TYPE.TERM_OF_USE,
      });
    }
  }, []);
  useEffect(() => {
    if (bDeleting === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete successfully",
          type: "success",
        })
      );
      dispatch(legalActions.resetMessageState());
    } else if (bDeleting === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete unsuccessfully",
          description: "Invalid config",
          type: "danger",
        })
      );
      dispatch(legalActions.resetMessageState());
    }

    if (bUpdating === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update successfully",
          type: "success",
        })
      );
      dispatch(legalActions.resetMessageState());
    } else if (bUpdating === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update unsuccessfully",
          description: "Invalid config",
          type: "danger",
        })
      );
      dispatch(legalActions.resetMessageState());
    }
  }, [dispatch, bDeleting, bUpdating]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Customer Service {">"} Term of Use
      </div>
      <div className="relative flex flex-col border-t gap-5 pl-6 pt-3">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">Term of Use</p>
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
          filter={{
            page: legalFilter.page,
            size: legalFilter.limit,
            total: legalFilterPage.total,
            totalPage: legalFilterPage.totalPages,
          }}
          loading={loading}
          handleChangeItemPerPage={handleChangeItemPerPage}
          handleChangePage={handleChangePage}
        />
        <div className="flex flex-row justify-start items-center gap-3">
          <Button
            className="btn btn-primary btn-md px-6 bg-sky-600 hover:bg-[#57a0f2]"
            onClick={() => router.push("term-of-use/publish")}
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

export default TermOfUseComponent;
