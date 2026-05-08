import { Button } from "@/app/components/bases/Button";
import Table, { IColumn } from "@/app/components/commons/Table";
import ImageSliderModal from "@/app/components/modals/ImageSliderModal";
import { resizeTextareaByContent } from "@/app/utils/utils";
import Image from "next/image";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { ImageItem } from "../hooks/useTrainingBLora";

interface TrainingTableProps {
  data: ImageItem[];
  isProcessing?: boolean;
  handleEditDescription?: (id: string, newDescription: string) => void;
  handleRemoveImage?: (id: string) => void;
  handleGenerateLabel?: (singleImageUrl?: string) => void;
  readOnly?: boolean;
  loadingRows?: { [key: string]: boolean };
  prompt?: string;
  setImages?: React.Dispatch<React.SetStateAction<ImageItem[]>>;
}

export const TrainingTable = memo(
  ({ data, handleRemoveImage, readOnly = false }: TrainingTableProps) => {
    const localTextareaRefs = useRef<{ [key: string]: HTMLTextAreaElement | null }>({});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

    useEffect(() => {
      data.forEach((item) => {
        const textarea = localTextareaRefs.current[item.id];
        if (textarea) {
          resizeTextareaByContent(textarea);
        }
      });
    }, [data]);

    const columns: IColumn<ImageItem>[] = useMemo(
      () => [
        {
          title: "No.",
          customHeaderTable: "w-[50px]",
          render: (_text, _item, index) => {
            const formattedId = (Number(index) + 1).toString().padStart(2, "0");
            return <p className="font-primary">{formattedId}</p>;
          },
        },
        {
          title: "Image",
          width: "200px",
          render: (_text, item, index) => {
            if (!item) return null;
            return (
              <div
                className="cursor-pointer"
                onClick={() => {
                  setSelectedImageIndex(Number(index));
                  setIsModalOpen(true);
                }}
              >
                <Image
                  src={item.url || ""}
                  alt=""
                  width={100}
                  height={100}
                  className="object-cover rounded"
                />
              </div>
            );
          },
          customClassTd: "w-[100px]",
        },
        {
          title: "",
          renderHeader: () => {
            return (
              <>
                {!readOnly && (
                  <div className="text-center">
                    <p>Delete</p>
                  </div>
                )}
              </>
            );
          },
          width: "100px",
          render: (_text, item) => {
            if (!item) return null;
            return (
              <>
                {!readOnly && (
                  <Button
                    onClick={() => handleRemoveImage?.(item.id)}
                    className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
                  >
                    Delete
                  </Button>
                )}
              </>
            );
          },
        },
      ],
      [readOnly, handleRemoveImage]
    );

    return (
      <>
        <Table
          columns={columns}
          data={data}
          showPagination={false}
          displayIndexNumber={false}
          isDisplayWhenNoData={true}
          isDisplayHeaderCenter={true}
          customDisplayData="flex flex-row items-center justify-center"
          hoveredRow={null}
          selectedRow={null}
        />
        <ImageSliderModal
          images={data.map((item) => item.url)}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          startIndex={selectedImageIndex}
        />
      </>
    );
  }
);

TrainingTable.displayName = "TrainingTable";
