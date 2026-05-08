import React, { useCallback, useEffect, useState } from "react";
import { Input } from "./bases/Input";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import {
  categoriesActions,
  categoriesAsyncActions,
} from "../features/customerService/categoriesSlice";
import Table, { IColumn } from "./commons/Table";
import { Button } from "./bases/Button";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import TooltipWrapper from "./TooltipWrapper";

function CategoriesTable(): React.ReactElement {
  const dispatch = useAppDispatch();
  const [errorMessage, setErrorMessage] = useState<{
    id: number | string;
    field: string;
    message: string;
  }>();
  const { categoriesList, bAdding, bUpdating, bDeleting, loading } = useAppSelector(
    (state) => state.categories
  );

  const handleOnChange = useCallback(
    (id: number, title: string) => {
      // dispatch(categoriesActions.updateCategories({ id: id, title: title, status: 0 }));
    },
    [dispatch]
  );

  const handleDeleteCategories = useCallback(
    async (id: number) => {
      dispatch(categoriesActions.setLoading(true));
      await dispatch(categoriesAsyncActions.deleteCategories({ ids: [id] }));
      await dispatch(categoriesAsyncActions.fetchCategoriesList());
    },
    [dispatch]
  );

  const handleToggleStatus = useCallback(
    async (item?: any) => {
      if (!item) return;
      dispatch(categoriesActions.setLoading(true));
      await dispatch(
        categoriesAsyncActions.updateCategoriesStatus({
          ...item,
          status: item.status === 1 ? 0 : 1,
        })
      );
      await dispatch(categoriesAsyncActions.fetchCategoriesList());
    },
    [dispatch]
  );

  const handleOnClickedBtnDelete = useCallback(
    async (id: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure you want to delete this record?",
          confirmText: "Delete",
          onActionHandler: () => handleDeleteCategories(id),
          customClassnameContent: "font-bold text-[#171717]",
        })
      );
    },
    [dispatch, handleDeleteCategories]
  );

  const onNameInputBluredHandler = useCallback(
    (itemRow?: any | undefined, e?: React.FocusEvent<HTMLInputElement>) => {
      const target = e?.currentTarget;
      const getID = itemRow ? itemRow.id : target?.getAttribute("data-id") || "";
      const id = isNaN(Number(getID)) ? getID : parseInt(getID.toString());
      const title = itemRow ? itemRow.title : target?.value;
      if (!title) return;

      const indexDuplicatedName = categoriesList
        .map((it, index) => ({ ...it, index }))
        .find((it) => it.id !== id && it.title.trim().toLowerCase() === title.trim().toLowerCase());

      setErrorMessage(
        indexDuplicatedName && {
          id,
          field: "name",
          message: `This category title is the same as the one in line ${
            indexDuplicatedName.index + 1
          }`,
        }
      );

      return indexDuplicatedName;
    },
    [categoriesList]
  );

  const handleOnClickedBtnRegister = useCallback(
    (id: number, itemRow?: any) => {
      // if (itemRow) {
      //   const item = [].find((ele) => ele.id === itemRow.id);
      //   const indexDuplicated = onNameInputBluredHandler(item);
      //   if (indexDuplicated) return;
      // }
      // [].map(async (item) => {
      //   if (item.id === id && errorMessage?.id !== item.id) {
      //     if (item.title.trim().length <= 0) return;
      //     const res: any = await dispatch(
      //       categoriesAsyncActions.addCategories({ title: item.title })
      //     );
      //     if (!res.error) {
      //       dispatch(
      //         categoriesActions.removeCategories({
      //           id: item.id,
      //           title: item.title,
      //           status: 0,
      //         })
      //       );
      //       dispatch(categoriesAsyncActions.fetchCategoriesList());
      //     }
      //   }
      // });
    },
    [dispatch, , errorMessage, onNameInputBluredHandler]
  );

  const handleClickToggleStatus = useCallback(
    async (item?: any) => {
      if (!item) return;
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: `Would you like to change the status to ${
            item.status === 1 ? "Inactive" : "Active"
          }?`,
          confirmText: "Yes",
          cancelText: "No",
          onActionHandler: () => handleToggleStatus(item),
          customClassnameContent: "font-bold text-[#171717]",
        })
      );
    },
    [dispatch, handleToggleStatus]
  );

  const columns: IColumn<any>[] = [
    {
      title: "Customer Categories",
      dataIndex: "title",
      render: (text, item) => {
        if (item?.createdAt === "")
          return (
            <TooltipWrapper message={errorMessage?.id === item?.id && errorMessage?.message}>
              <Input
                onChange={(e) => handleOnChange(item?.id as number, e.target.value)}
                onBlur={(e) => onNameInputBluredHandler(undefined, e)}
                data-id={item.id}
                className="input-sm input-border max-w-[200px]"
                // value={categoriesArray.find((ele) => ele.id === item?.id)?.title}
              />
            </TooltipWrapper>
          );
        return <div className="w-[200px] text-center">{text}</div>;
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (id, item) => {
        if (item?.createdAt === "")
          return (
            <div className="flex justify-center items-center btn-primary btn-md bg-sky-600 hover:bg-[#57a0f2] w-[90px] cursor-pointer">
              {"Inactive"}
            </div>
          );
        if (id === 0)
          return (
            <div
              className="flex justify-center items-center btn-primary btn-md bg-sky-600 hover:bg-[#57a0f2] w-[90px] cursor-pointer"
              onClick={() => handleClickToggleStatus(item)}
            >
              {"Inactive"}
            </div>
          );
        return (
          <div
            className="flex justify-center items-center btn-primary btn-md w-[90px] cursor-pointer"
            onClick={() => handleClickToggleStatus(item)}
          >
            {"Active"}
          </div>
        );
      },
    },
    {
      title: "Delete/Add",
      dataIndex: "id",
      render: (id, item) => {
        if (!item?.createdAt)
          return (
            <Button
              onClick={() => handleOnClickedBtnRegister(id as number, item)}
              className="btn btn-third btn-md px-6"
            >
              Register
            </Button>
          );
        return (
          <Button
            onClick={() => handleOnClickedBtnDelete(id as number)}
            className="btn btn-primary btn-md px-6"
          >
            Delete
          </Button>
        );
      },
    },
  ];

  useEffect(() => {
    dispatch(categoriesActions.setLoading(true));
    dispatch(categoriesAsyncActions.fetchCategoriesList());
  }, [dispatch]);

  useEffect(() => {
    const message = bUpdating ? "Update" : "Add";
    if (bUpdating === "fulfilled" || bAdding === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: `${message} successfully`,
          type: "success",
        })
      );
    } else if (bUpdating === "rejected" || bAdding === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: `${message} unsuccessfully`,
          description: "Invalid config",
          type: "danger",
        })
      );
    }
    if (message === "Add") {
      dispatch(categoriesActions.resetAdding());
    } else if (message === "Update") {
      dispatch(categoriesActions.resetUpdating());
    }
  }, [bUpdating, bAdding, dispatch]);

  useEffect(() => {
    if (bDeleting === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete successfully",
          type: "success",
        })
      );
    } else if (bDeleting === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete unsuccessfully",
          description: "Invalid config",
          type: "danger",
        })
      );
    }
    dispatch(categoriesActions.resetDeleting());
  }, [dispatch, bDeleting]);

  useEffect(() => {
    if (!errorMessage?.id) return;

    const element = document.querySelector(`[data-id="${errorMessage.id}"]`);
    element?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  }, [errorMessage]);

  return (
    <div className="flex flex-col items-stretch max-h-[60vh] ">
      <div id="categories-table" className="overflow-scroll scrollbar-thin m-0 p-0">
        <Table
          columns={columns}
          data={categoriesList}
          displayIndexNumber={false}
          displayIndexNumberWithoutFilter={true}
          isDisplayHeaderCenter
          isNeedMargin={false}
          customDisplayData="flex flex-row items-center justify-center"
          showPagination={false}
          loading={loading}
        />
      </div>
    </div>
  );
}

export default CategoriesTable;
