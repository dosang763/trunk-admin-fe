import { useAppSelector } from "@/app/hooks/common";
import GridTable, { IGridColumn } from "../../commons/GridTable";
import { UserContent } from "@/app/features/qaCustomerService/qaCustomerServiceAPI";
import moment from "moment";
import { TTabelName } from "./MemberDetailsComponent";
import AppTextWithTooltip from "../../bases/AppTextWithTooltip";
import { getNameByCodeLanguage } from "@/app/constants/constant";
import { convertOsToText } from "@/app/utils/format";

interface Props {
  handleClickView?: (key: keyof TTabelName) => void;
}

const UsageHistory = ({ handleClickView }: Props) => {
  const { memberDetail } = useAppSelector((state) => state.user);
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);

  const columns: IGridColumn<UserContent>[] = [
    {
      title: "Date",
      dataIndex: "lastUpdateTime",
      render: (text) => {
        return <>{moment(Number(text)).format("YYYY-MM-DD HH:mm:ss")}</>;
      },
    },
    {
      title: "Access Type",
      dataIndex: "platform",
      render: (text) => {
        const platform = String(text);
        return <>{platform === "pc" ? "PC" : "Mobile"}</>;
      },
    },
    {
      title: "Devices Type",
      dataIndex: "os",
      render: (text) => {
        // Use a common converter for OS code to display text
        const os = String(text);
        return <>{convertOsToText(os)}</>;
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
          return (
            <AppTextWithTooltip text={String(content.title)}>
              {String(content.title)}
            </AppTextWithTooltip>
          );
        }
        return <AppTextWithTooltip text={String(content)}>{String(content)}</AppTextWithTooltip>;
      },
      customClassTd: "max-w-[238px]",
    },
    {
      title: "Episode",
      dataIndex: "episode",
      render: (_, item) => {
        return <>{item?.episode?.episodeNumber || "-"}</>;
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
        return <>{item?.content?.author?.name || "-"}</>;
      },
    },

    {
      title: "Language",
      dataIndex: "language",

      render(value) {
        if (!value) return "";
        return (
          <span className="capitalize">
            {getNameByCodeLanguage(languagesSupport, value.toString())}
          </span>
        );
      },
    },
    {
      title: "IP",
      dataIndex: "ipAddress",
      render: (text) => {
        return <>{String(text) || "-"}</>;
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
          onClick={() => handleClickView?.("contentHistory")}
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
