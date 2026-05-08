import classNames from "classnames";
import { useCallback, useEffect } from "react";
import {
  TLinktreeConfig,
  linktreeConfigActions,
  linktreeConfigAsyncActions,
} from "../features/configuration/linktreeManagingCategoriesSlice";
import { modalSliceActions } from "../features/modal/modal";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { capitalizeFirstLetter } from "../utils/utils";
import TooltipWrapper from "./TooltipWrapper";
import { Input } from "./bases/Input";
import Table, { IColumn } from "./commons/Table";

const LinktreeTable = (): React.ReactElement => {
  const dispatch = useAppDispatch();
  const { linktreeStat, error } = useAppSelector((state) => state.linktree);

  const columns: IColumn<TLinktreeConfig>[] = [
    {
      title: "Linktree Categories 1",
      dataIndex: "categories1",
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Linktree Categories 2",
      dataIndex: "categories2",
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Url",
      dataIndex: "url",
      render: (text, item, index) => {
        return (
          <TooltipWrapper
            message={error.id === item?.id && error.field === "url" ? error.message : ""}
          >
            <Input
              type="text"
              className="input-border h-[45px] rounded-xl px-[16px] text-[16px] min-w-[234px]"
              value={text}
              onChange={(e) =>
                handleChangeLinktreeConfig(
                  (e.target as HTMLInputElement).value,
                  "url",
                  item,
                  Number(index),
                )
              }
            />
          </TooltipWrapper>
        );
      },
    },
    {
      title: "View",
      dataIndex: "view",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "",
      dataIndex: "status",
      render: (text, item) => {
        if (!text) return;
        return (
          <div
            className={classNames(
              "flex justify-center items-center btn-primary btn-md w-[90px] cursor-pointer",
              {
                "bg-sky-600 hover:bg-[#57a0f2]": text === "inactive",
              },
            )}
            onClick={() => handleClickToggleStatus(item)}
          >
            {capitalizeFirstLetter(String(text))}
          </div>
        );
      },
    },
  ];

  const handleChangeLinktreeConfig = useCallback(
    async (
      value: string,
      key: keyof TLinktreeConfig,
      item: TLinktreeConfig | undefined,
      index: number,
    ) => {
      if (isNaN(index) || !item) return;

      if (item.id === error.id && key === error.field)
        dispatch(linktreeConfigActions.resetErrorLinktree());

      const cloneData: TLinktreeConfig = { ...item };
      cloneData[key] = value.trim();
      dispatch(linktreeConfigActions.setLinktreeConfig({ value: cloneData, index }));
    },
    [dispatch, error],
  );

  const handleConfirmToggleStatus = useCallback(
    async (item: TLinktreeConfig) => {
      const cloneData = { ...item };
      cloneData.status = item.status === "active" ? "inactive" : "active";
      await dispatch(linktreeConfigAsyncActions.updateLinktreeConfiguration([cloneData]));
    },
    [dispatch],
  );

  const handleClickToggleStatus = useCallback(
    async (item?: TLinktreeConfig) => {
      if (!item) return;
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: `Would you like to change the status to ${
            item.status === "active" ? "Inactive" : "Active"
          }?`,
          onActionHandler: () => handleConfirmToggleStatus(item),
          confirmText: "Yes",
          cancelText: "No",
          customClassnameContent: "font-bold text-[#171717]",
        }),
      );
    },
    [dispatch, handleConfirmToggleStatus],
  );

  useEffect(() => {
    dispatch(linktreeConfigAsyncActions.fetchLinktreeConfiguration(undefined));
  }, [dispatch]);

  return (
    <div className="flex flex-col items-stretch max-h-[60vh] ">
      <div id="categories-table" className="overflow-scroll scrollbar-thin m-0 p-0">
        <Table
          columns={columns}
          data={linktreeStat}
          displayIndexNumber={false}
          displayIndexNumberWithoutFilter={true}
          isDisplayHeaderCenter
          isNeedMargin={false}
          customDisplayData="flex flex-row items-center justify-center"
          showPagination={false}
        />
      </div>
    </div>
  );
};

export default LinktreeTable;
