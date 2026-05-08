import Table, { IColumn } from "@/app/components/commons/Table";
import ImageSliderModal from "@/app/components/modals/ImageSliderModal";
import Image from "next/image";
import { useState } from "react";
import { SampleItem } from "../types/SampleTypes";
interface SampleTableProps {
  data: SampleItem[];
  isLoading: boolean;
}

const DetailPanelSample: React.FC<SampleTableProps> = ({ data, isLoading }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const columns: IColumn<SampleItem>[] = [
    {
      title: "No.",
      render: (text, item, index) => {
        const formattedId = (Number(index) + 1).toString().padStart(2, "0");
        return <div className="font-primary">{formattedId}</div>;
      },
      customClassTd: "!py-[5px] !text-[14px] w-[5%]",
      customHeaderTable: "text-[#000] !pb-3",
    },
    {
      title: "Image",
      dataIndex: "imgUrl",
      render: (text, item, index) => {
        return (
          <div
            className="cursor-pointer"
            onClick={() => {
              setSelectedImageIndex(Number(index));
              setIsModalOpen(true);
            }}
          >
            <Image src={item?.imgUrl || ""} alt="image" width={100} height={100} />
          </div>
        );
      },
      customClassTd: "!py-[5px] !text-[14px] w-[200px]",
      customHeaderTable: "text-[#000] !pb-3",
    },
    {
      title: "Description Label",
      dataIndex: "prompt",
      sortable: false,
      render: (text) => {
        return (
          <div className="text-[14px] border border-[#D9D9D9] bg-[#F5F5F5] p-4 rounded-lg font-normal w-full">
            {text as string}
          </div>
        );
      },
      customClassTd: "!py-[5px]",
      customHeaderTable: "text-[#000] !pb-3",
    },
  ];
  return (
    <>
      <Table
        columns={columns}
        customerTheadClass="!bg-[#A8A8A8]"
        data={data}
        displayIndexNumber={false}
        textNoDataSearch="No admin account found for this search"
        loading={isLoading}
        isDisplayHeaderCenter={true}
        customDisplayData="flex flex-row items-center justify-center"
        showPagination={false}
        customClassForWrapper="border-none"
        customNoData="!py-[40px]"
        selectedRow={1} // data is not have id
        hoveredRow={1} // data is not have id
      />

      <ImageSliderModal
        images={data.map((item) => item.imgUrl)}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        startIndex={selectedImageIndex}
      />
    </>
  );
};

export default DetailPanelSample;
