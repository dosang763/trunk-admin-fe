import moment from "moment";
import { Button } from "../../bases/Button";
import Tooltip from "../../bases/Tooltip";
import Table, { IColumn } from "../../commons/Table";
import { IInquiryHistoryData } from "@/app/features/user/userSlice";
import { shortenString } from "@/app/utils/format";
import Image from "next/image";
import { capitalizeFirstLetter } from "@/app/utils/utils";
import { useAppSelector } from "@/app/hooks/common";
import { TTabelName } from "./MemberDetailsComponent";

interface InquiryHistoryProps {
  handleClickView?: (key: keyof TTabelName) => void;
  handleClickPopupPreviewImage?: (key: string) => void;
  handleClickResponseDate?: (id: number) => void;
}
const InquiryHistory = ({
  handleClickPopupPreviewImage,
  handleClickResponseDate,
  handleClickView,
}: InquiryHistoryProps) => {
  const { inquiryHistory } = useAppSelector((state) => state.user);

  const columnInquiryHistory: IColumn<IInquiryHistoryData>[] = [
    {
      title: "Inquiry Date",
      dataIndex: "createdAt",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Title",
      dataIndex: "title",
      sortable: false,
      render: (text, item) => {
        if (!text) return "-";
        return (
          <Tooltip message={text as string} position="left" className="min-w-[240px]">
            <div
              className="cursor-pointer"
              onClick={() => {
                const newWindow = window.open(
                  `/customer-service/question-answer/details?id=${item?.id}`,
                  "_blank"
                );
                newWindow?.focus();
              }}
            >
              {shortenString(text as string, 30)}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: "File Upload",
      dataIndex: "fileUpload",
      sortable: false,
      render: (images) => {
        if (
          !images ||
          typeof images !== "object" ||
          (typeof images === "object" && images.length === 0)
        )
          return "-";
        return (
          <div className="!my-[-19px] flex items-center justify-start gap-[1px]">
            {images.map((item, index) => (
              <Image
                key={index}
                src={String(item)}
                alt={String(item)}
                height={42}
                width={42}
                onClick={() => handleClickPopupPreviewImage?.(item)}
                className="cursor-pointer mr-2"
              />
            ))}
          </div>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{capitalizeFirstLetter(String(text))}</>;
      },
    },
    {
      title: "Handler",
      dataIndex: "handler",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Response Date",
      dataIndex: "responseDate",
      sortable: false,
      render: (text, item) => {
        return (
          <div
            className="cursor-pointer"
            onClick={() => handleClickResponseDate?.(Number(item?.id))}
          >
            {text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-"}
          </div>
        );
      },
    },
    {
      title: "Confirmation Date",
      dataIndex: "confirmDate",
      sortable: false,
      render: (text) => {
        return <>{text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-"}</>;
      },
    },
  ];

  return (
    <div className="flex flex-col w-full">
      <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
        Inquiry History{" "}
        <span>
          <Button
            className="btn btn-primary btn-md"
            onClick={() => handleClickView?.("inquiryHistory")}
          >
            View+
          </Button>
        </span>
      </p>
      <div className="w-full mt-[5px]">
        <Table
          columns={columnInquiryHistory}
          data={inquiryHistory.data}
          isNeedMargin={false}
          showPagination={false}
          displayIndexNumber={false}
          customBodyTable="text-[15px]"
        />
      </div>
    </div>
  );
};

export default InquiryHistory;
