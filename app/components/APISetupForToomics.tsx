import { useCallback, useEffect } from "react";
import { TResponseApiSetting } from "../features/admin/adminAPI";
import { adminActions, adminAsyncActions } from "../features/admin/adminSlice";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import Table, { IColumn } from "./commons/Table";

const ApiSetupForToomics = () => {
  const dispatch = useAppDispatch();
  const { setting, bUpdating } = useAppSelector((state) => state.admin);

  const columns: IColumn<TResponseApiSetting>[] = [
    {
      title: "Type",
      dataIndex: "type",
      sortable: false,
      render: (text) => <div className="white">{text}</div>,
      width: "20%",
    },
    {
      title: "Message",
      dataIndex: "message",
      sortable: false,
      render: (text, ele, index) => (
        <Input
          value={text}
          className="input-md input-border mr-[25px] h-10 text-left font-semibold rounded-md w-full"
          onChange={(e) =>
            handleChangeInput(
              (e.target as HTMLInputElement).value,
              "message",
              ele,
              index || index === 0 ? index : -1,
            )
          }
        />
      ),
      width: "40%",
    },
    {
      title: "Add TOO3 Link",
      dataIndex: "link",
      sortable: false,
      render: (text, ele, index) => (
        <Input
          value={text}
          onChange={(e) =>
            handleChangeInput(
              (e.target as HTMLInputElement).value,
              "link",
              ele,
              index || index === 0 ? index : -1,
            )
          }
          className="input-md input-border mr-[25px] h-10 text-left font-semibold rounded-md w-full"
        />
      ),
      width: "40%",
    },
  ];

  const handleOnUpdateBtnClicked = useCallback(() => {
    const cloneListArr = setting.map((ele) => {
      const { type, message, link } = ele;
      return {
        type,
        message,
        link,
      };
    });
    const body = {
      data: cloneListArr,
    };
    dispatch(adminAsyncActions.updateResponseApiSetting(body));
  }, [setting, dispatch]);

  const handleChangeInput = useCallback(
    (value: string, key: string, ele: TResponseApiSetting | undefined, index: number) => {
      if (ele) {
        const cloneObj = { ...ele };
        cloneObj[key] = value;
        dispatch(
          adminActions.setSetting({
            value: cloneObj,
            index,
          }),
        );
      }
    },
    [dispatch],
  );

  useEffect(() => {
    dispatch(adminAsyncActions.fetchResponseApiSetting());
  }, [dispatch]);

  useEffect(() => {
    if (bUpdating === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update successfully",
          description: "The record has been updated.",
          type: "success",
        }),
      );
    } else if (bUpdating === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update unsuccessfully",
          description: "Invalid config",
          type: "danger",
        }),
      );
    }
    dispatch(adminActions.resetUpdating());
  }, [bUpdating, dispatch]);

  return (
    <>
      <div className="flex items-baseline mt-[10px] justify-end">
        <Button onClick={handleOnUpdateBtnClicked} className="btn btn-primary btn-md w-fit">
          Update
        </Button>
      </div>
      <Table
        columns={columns}
        data={setting}
        showPagination={false}
        displayIndexNumber={false}
        textNoDataSearch="No records"
      />
    </>
  );
};

export default ApiSetupForToomics;
