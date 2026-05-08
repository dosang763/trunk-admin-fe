import moment from "moment";
import { useEffect } from "react";
import { configPoolAsyncActions, TSwapPoolLogs } from "../features/configuration/configPoolSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance } from "../utils/format";
import Table, { IColumn } from "./commons/Table";

const LatestHistorySection = () => {
  const dispatch = useAppDispatch();
  const { listHistory } = useAppSelector((state) => state.poolConfig);

  const columns: IColumn<TSwapPoolLogs>[] = [
    {
      title: "Day",
      dataIndex: "createdAt",
      sortable: false,
      render: (text) => <div className="white">{moment(text as string).format("YYYY/MM/DD")}</div>,
      width: "10%",
    },
    {
      title: "Time",
      dataIndex: "createdAt",
      sortable: false,
      render: (text) => <div className="white">{moment(text as string).format("HH:mm")}</div>,
      width: "12.8%",
    },
    {
      title: "Remaining FLKZ",
      dataIndex: "remaningSGT",
      sortable: false,
      render: (text) => <div>{formatIntBalance(text ? text : 0)}</div>,
      width: "12.8%",
    },
    {
      title: "Setup swap pool",
      dataIndex: "setupSwapPool",
      sortable: false,
      render: (text) => <div>{formatIntBalance(text ? text : 0)}</div>,
      width: "12.8%",
    },
    {
      title: "Initial swap pool",
      dataIndex: "initialValue",
      sortable: false,
      render: (text) => <div>{formatIntBalance(text ? text : 0)}</div>,
      width: "12.8%",
    },
    {
      title: "FLKZ swapped out",
      dataIndex: "swapPutOutSGT",
      sortable: false,
      render: (text) => <div>{formatIntBalance(text ? text : 0)}</div>,
      width: "12.8%",
    },
    {
      title: "FLKZ swapped in",
      dataIndex: "swappedSGT",
      sortable: false,
      render: (text) => <div>{formatIntBalance(text ? text : 0)}</div>,
      width: "12.8%",
    },
    {
      title: "Current swappable FLKZ",
      dataIndex: "currentValue",
      sortable: false,
      render: (text) => <div>{formatIntBalance(text ? text : 0)}</div>,
      width: "12.8%",
    },
  ];

  useEffect(() => {
    dispatch(configPoolAsyncActions.fetchSwapPoolLog());
  }, [dispatch]);

  return (
    <>
      <div className="text-2xl text-[#171717]/90 font-bold mt-[30px]">Latest History</div>
      <Table
        columns={columns}
        data={listHistory}
        showPagination={false}
        displayIndexNumber={false}
        textNoDataSearch="No records"
      />
    </>
  );
};

export default LatestHistorySection;
