import moment from "moment";
import { Button } from "../../bases/Button";
import Tooltip from "../../bases/Tooltip";
import Table, { IColumn } from "../../commons/Table";

import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { shortenString } from "@/app/utils/format";
import { capitalizeFirstLetter } from "@/app/utils/utils";
import Image from "next/image";
import { TTabelName } from "./MemberDetailsComponent";
import { formatDateByTimestamp } from "@/app/utils/formatDate";

interface InquiryHistoryProps {
  handleClickView?: (key: keyof TTabelName) => void;
  handleClickPopupPreviewImage?: (key: string) => void;
  handleClickResponseDate?: (id: number) => void;
  id?: string | string[];
}
const InquiryHistory = ({
  handleClickPopupPreviewImage,
  handleClickResponseDate,
  handleClickView,
  id,
}: InquiryHistoryProps) => {
  const { memberDetail } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();

  const columnInquiryHistory: IColumn<any>[] = [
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
      dataIndex: "subject",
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
      dataIndex: "attachments",
      sortable: false,
      render: (_, item) => {
        if (!item.attachments) return "-";
        return (
          <div className="!my-[-19px] flex items-center justify-start gap-[1px]">
            {item.attachments.map((item: any, index: any) => (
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
      dataIndex: "assignedAdmin",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{text?.username}</>;
      },
    },
    {
      title: "Response Date",
      dataIndex: "AdminResponseTime",
      sortable: false,
      render: (text, item) => {
        return (
          <div
            className="cursor-pointer"
            onClick={() => handleClickResponseDate?.(Number(item?.id))}
          >
            {text ? formatDateByTimestamp(Number(text) / 1000, "YYYY-MM-DD HH:mm:ss") : "-"}
          </div>
        );
      },
    },
    {
      title: "Confirmation Date",
      dataIndex: "responseTimeUserRead",
      sortable: false,
      render: (text) => {
        return (
          <>{text ? formatDateByTimestamp(Number(text) / 1000, "YYYY-MM-DD HH:mm:ss") : "-"}</>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col w-full">
      <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px] gap-16">
        1:1 Q&A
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
          data={memberDetail?.supportTickets || []}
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
