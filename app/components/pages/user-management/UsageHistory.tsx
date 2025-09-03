import { useAppSelector } from "@/app/hooks/common";
import GridTable, { IGridColumn } from "../../commons/GridTable";
import { UserContent } from "@/app/features/qaCustomerService/qaCustomerServiceAPI";
import moment from "moment";
import { TTabelName } from "./MemberDetailsComponent";

interface Props {
  handleClickView?: (key: keyof TTabelName) => void;
}

const UsageHistory = ({ handleClickView }: Props) => {
  const { memberDetail } = useAppSelector((state) => state.user);

  const columns: IGridColumn<UserContent>[] = [
    {
      title: "Date",
      dataIndex: "createdAt",
      render: (text) => {
        return <>{moment(String(text)).format("YYYY-MM-DD HH:mm:ss")}</>;
      },
    },
    {
      title: "Access Type",
      dataIndex: "type",
      render: (text) => {
        return <>{String(text)}</>;
      },
    },
    {
      title: "Devices Type",
      dataIndex: "type", // Using type as fallback since devices_type doesn't exist
      render: (text) => {
        return <>{String(text)}</>;
      },
    },
    {
      title: "Content Type",
      dataIndex: "content",
      render: (_, item) => {
        return <>{item?.content?.isAdult ? "Adult" : "Non-Adult"}</>;
      },
    },
    {
      title: "Title",
      dataIndex: "content",
      render: (content) => {
        if (content && typeof content === "object" && "title" in content) {
          return <>{String(content.title)}</>;
        }
        return <>{String(content)}</>;
      },
    },
    {
      title: "Episode",
      dataIndex: "episode",
      render: (_, item) => {
        return <>{item?.episode?.title || "-"}</>;
      },
    },
    {
      title: "Paid/Free",
      dataIndex: "episode",
      render: (_, item) => {
        return <>{item?.episode?.paymentType === "paid" ? "Paid" : "Free"}</>;
      },
    },
    {
      title: "Story Author",
      dataIndex: "content",
      render: (_, item) => {
        return <>{"-"}</>;
      },
    },

    {
      title: "Language",
      dataIndex: "content",
      render: (_, item) => {
        return <>{"-"}</>;
      },
    },
    {
      title: "IP",
      dataIndex: "id",
      render: (text) => {
        return <>{String(text)}</>;
      },
    },
  ];

  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-row items-center justify-between">
        <div className="font-bold text-[#171717]/90 w-full text-[17px]">
          Usage Historyㅣ Total Usage Count : {memberDetail?.userContents.length}
        </div>
        <div
          className="shrink-0 hover:underline hover:cursor-pointer hover:font-semibold"
          // onClick={() => handleClickView?.("contentHistory")}
        >
          [View All]
        </div>
      </div>
      <div className="w-full text-[#171717]/50 mt-1.5">
        <GridTable columns={columns} data={memberDetail?.userContents} />
      </div>
    </div>
  );
};

export default UsageHistory;
