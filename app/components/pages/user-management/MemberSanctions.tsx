import { Button } from "../../bases/Button";
import Table, { IColumn } from "../../commons/Table";
import { TMemberSanctionsInfo } from "@/app/features/memberSanctions/memberSanctionsSlice";
import { useAppSelector } from "@/app/hooks/common";
import { TTabelName } from "./MemberDetailsComponent";
import AppTextWithTooltip from "../../bases/AppTextWithTooltip";
import { formatDate } from "@/app/utils/formatDate";

interface IMemberSanctions {
  handleClickView?: (key: keyof TTabelName) => void;
}
const MemberSanctions = ({ handleClickView }: IMemberSanctions) => {
  const { memberSanctionsInfo, memberDetail } = useAppSelector((state) => state.user);

  const columnMemberSanctionsInfo: IColumn<TMemberSanctionsInfo>[] = [
    {
      title: "Actions",
      dataIndex: "type",
      render: (_text) => {
        return "Banned";
      },
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      render: (text) => {
        return <>{formatDate(text as string)}</>;
      },
    },
    {
      title: "Sanctions period",
      dataIndex: "type",
      render: (text, item) => {
        if (text === "period") {
          const startDate = item?.startDate
            ? formatDate(item?.startDate as string, "YYYY/MM/DD", true)
            : "";
          const endDate = item?.endDate
            ? formatDate(item?.endDate as string, "YYYY/MM/DD", true)
            : "";
          return <>{"from " + startDate + " to " + endDate}</>;
        }
        return "-";
      },
    },
    {
      title: "Reasons",
      dataIndex: "reason",
      render: (text) => {
        if (!text) return "-";
        return <AppTextWithTooltip text={text as string} />;
      },
    },
    {
      title: "Admin notes",
      dataIndex: "adminNote",
      render: (text) => {
        if (!text) return "-";
        return <AppTextWithTooltip text={text as string} />;
      },
    },
    {
      title: "Created by",
      dataIndex: "admin",
      render: (_text, item) => {
        return <AppTextWithTooltip text={item?.admin?.email as string} />;
      },
    },
  ];

  return (
    <div className="flex flex-col w-full">
<<<<<<< HEAD
      <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
        Member Sanctions{" "}
=======
      <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px]  gap-16">
        Member Sanctions
>>>>>>> 436f8c0cf901add5e081e7c0c6965c5efe97aaf2
        <span>
          <Button
            className="btn btn-primary btn-md"
            onClick={() => handleClickView?.("memberSanctions")}
          >
            View+
          </Button>
        </span>
      </p>
      <div className="w-full mt-[5px]">
        <Table
          columns={columnMemberSanctionsInfo}
          data={memberSanctionsInfo}
          isNeedMargin={false}
          showPagination={false}
          displayIndexNumber={false}
          customBodyTable="text-[15px]"
        />
      </div>
    </div>
  );
};

export default MemberSanctions;
