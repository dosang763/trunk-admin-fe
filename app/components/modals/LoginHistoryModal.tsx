import moment from "moment";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { MOBILE, PC } from "../../constants/constant";
import { ILoginHistory } from "../../features/detailBasicInfo/loginHistory.type";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { capitalizeFirstLetter } from "../../utils/utils";
import Modal from "../bases/Modal";
import Table, { IColumn } from "../commons/Table";
import { loginHistoryAsyncActions } from "@/app/features/detailBasicInfo/loginHistorySlice";

export interface ILoginHistoryModalProps {
  container: HTMLElement;
  userId?: number;
}

const LoginHistoryModal = ({ container, userId }: ILoginHistoryModalProps) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { loginHistoryList } = useAppSelector((state) => state.loginHistory);

  const { email } = router.query;

  const columnLoginHistory: IColumn<ILoginHistory>[] = [
    {
      title: "Date",
      dataIndex: "createdAt",
      render: (text) => {
        return <>{text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-"}</>;
      },
    },
    {
      title: "Login IP",
      dataIndex: "ipAddress",
      render: (text) => {
        return <>{text || "-"} </>;
      },
    },
    {
      title: "SNS",
      dataIndex: "loginMethod",
      render: (text) => {
        return <div className="capitalize">{(text as string) || "-"}</div>;
      },
    },
    {
      title: "Access Device",
      dataIndex: "platform",
      render: (text) => {
        switch (text) {
          case "mobile":
            return <>{capitalizeFirstLetter(String(MOBILE)) || "-"}</>;

          case "pc":
            return <>{capitalizeFirstLetter(String(PC)) || "-"}</>;
          default:
            return "-";
        }
      },
    },
  ];

  useEffect(() => {
    dispatch(
      loginHistoryAsyncActions.fetchLoginHistoryList({
        page: 1,
        limit: 999,
        userEmail: email as string,
      })
    );
  }, [dispatch, email]);

  return (
    <Modal
      className="max-h-[690px] max-w-[700px] min-w-[700px] overflow-auto scrollbar-thin flex flex-col h-max pb-7 px-9 mt-3"
      container={container}
    >
      <div className="w-modal text-[28px] text-[#171717] leading-[40px] font-bold">
        Login History
      </div>
      <div className="col-span-1 border-t mt-6 text-base w-full">
        <Table
          columns={columnLoginHistory}
          data={loginHistoryList}
          displayIndexNumber={true}
          customBodyTable="text-[15px] text-center"
          isDisplayHeaderCenter={true}
          showPagination={false}
        />
      </div>
    </Modal>
  );
};

export default LoginHistoryModal;
