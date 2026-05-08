import { Button } from "@/app/components/bases/Button";
import Table, { IColumn } from "@/app/components/commons/Table";
import DeleteOutlineIcon from "@/app/components/icons/DeleteOutlineIcon";
import ImageSliderModal from "@/app/components/modals/ImageSliderModal";
import { AiWebtoonSyntheticDataType } from "@/app/constants/enumBE";
import { resizeTextareaByContent } from "@/app/utils/utils";
import classNames from "classnames";
import { debounce } from "lodash";
import Image from "next/image";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { ResultImage, SyntheticDataImage } from "../types/SyntheticDataTypes";
import ModalSelectImageResult from "./ModalSelectImageResult";

interface TrainingSyntheticTableProps {
  data: SyntheticDataImage[];
  isProcessing?: boolean;
  handleEditDescription?: (id: number, newDescription: string) => void;
  handleOpenConfirmDelete?: (id: number) => void;
  handleGenerateLabel?: (id: number) => void;
  loadingRows?: { [key: string]: boolean };
  prompt?: string;
  typeTraining: AiWebtoonSyntheticDataType;
  handleDownloadImage: (imageUrl: string) => void;
  loading?: boolean;
  onSaveSlectImage?: (resultImageId: number) => void;
}

export const TrainingSyntheticTable = memo(
  ({
    data,
    handleOpenConfirmDelete,
    typeTraining,
    handleEditDescription,
    handleGenerateLabel,
    handleDownloadImage,
    loading,
    isProcessing,
    onSaveSlectImage,
  }: TrainingSyntheticTableProps) => {
    const localTextareaRefs = useRef<{ [key: string]: HTMLTextAreaElement | null }>({});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [typeShowImage, setTypeShowImage] = useState<"input_image" | "result_image" | null>(null);
    const [resultImages, setResultImages] = useState<ResultImage[]>([]);

    useEffect(() => {
      data.forEach((item) => {
        const textarea = localTextareaRefs.current[item.id];
        if (textarea) {
          resizeTextareaByContent(textarea);
        }
      });
    }, [data]);

    const handleClick = debounce((id: number) => {
      handleGenerateLabel?.(id);
    }, 1000);

  // Common column reusable
    const commonColumns: IColumn<SyntheticDataImage>[] = useMemo(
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
          title: "Input Image",
          render: (_text, item, index) => {
            if (!item) return null;
            return (
              <div className="flex items-center gap-5">
                <div
                  className="cursor-pointer min-w-[150px] h-[150px]"
                  onClick={() => {
                    setSelectedImageIndex(Number(index));
                    setTypeShowImage("input_image");
                    setIsModalOpen(true);
                  }}
                >
                  <Image
                    src={item.image || ""}
                    alt=""
                    width={150}
                    height={150}
                    className="object-cover rounded"
                  />
                </div>
                {typeTraining === AiWebtoonSyntheticDataType.BLoraImages && (
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
                    onClick={() => handleClick(item?.id)}
                    disabled={isProcessing || item.status === "generating"}
                  >
                    {item.status === "generating" ? "Generating..." : "Generate"}
                  </Button>
                )}
              </div>
            );
          },
        },
        ...(typeTraining !== AiWebtoonSyntheticDataType.BLoraImages
          ? [
              {
                title: "Prompt",
                render: (_text: any, item: any) => {
                  if (!item) return null;
                  return (
                    <div className="flex flex-col gap-4">
                      <textarea
                        ref={(el) => (localTextareaRefs.current[item?.id || ""] = el)}
                        value={item?.prompt || ""}
                        onChange={(e) => {
                          if (item && handleEditDescription) {
                            handleEditDescription(item.id, e.target.value);
                            resizeTextareaByContent(e.target);
                          }
                        }}
                        rows={3}
                        className={classNames(
                          "p-2 border rounded resize-none outline-none overflow-hidden font-normal w-[350px]"
                        )}
                      />
                      <div className="flex justify-end">
                        <Button
                          className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
                          onClick={() => handleClick(item?.id)}
                          disabled={isProcessing || item.status === "generating"}
                        >
                          {item.status === "generating" ? "Generating..." : "Generate"}
                        </Button>
                      </div>
                    </div>
                  );
                },
              },
            ]
          : []),
        {
          title: "Result Image",
          render: (_text, item, _index) => {
            if (!item || item?.resultImages?.length === 0) return null;
            const indexImage = data
              .flatMap((item) => {
                return item.activeResultImage && item.activeResultImage.image
                  ? [item.activeResultImage.image]
                  : [];
              })
              .findIndex((image) => image === item.activeResultImage?.image);

            return (
              <div className="flex items-center gap-5">
                <div
                  className="cursor-pointer w-[150px]"
                  onClick={() => {
                    setSelectedImageIndex(Number(indexImage));
                    setTypeShowImage("result_image");
                    setIsModalOpen(true);
                  }}
                >
                  <Image
                    src={item.activeResultImage?.image || ""}
                    alt=""
                    width={150}
                    height={150}
                    className="object-cover rounded"
                  />
                </div>
                <div className="flex flex-col gap-3">
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
                    onClick={() =>
                      handleDownloadImage(item?.activeResultImage?.image.toString() || "")
                    }
                  >
                    Download
                  </Button>
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
                    disabled={item.resultImages?.length === 1}
                    onClick={() => setResultImages(item.resultImages)}
                  >
                    Select Image
                  </Button>
                </div>
              </div>
            );
          },
        },
        {
          title: "",
          width: "100px",
          render: (_text, item) => {
            if (!item) return null;
            return (
              <div className="flex flex-row items-center gap-2">
                <Button onClick={() => handleOpenConfirmDelete?.(item.id)}>
                  <DeleteOutlineIcon />
                </Button>
              </div>
            );
          },
        },
      ],
      [
        handleDownloadImage,
        handleEditDescription,
        handleGenerateLabel,
        handleOpenConfirmDelete,
        typeTraining,
        isProcessing,
        handleClick,
      ]
    );

    return (
      <>
        <Table
          columns={commonColumns}
          data={data}
          showPagination={false}
          displayIndexNumber={false}
          isDisplayWhenNoData={true}
          isDisplayHeaderCenter={true}
          selectedRow={null}
          hoveredRow={null}
          isNeedMargin={false}
          customDisplayData="flex flex-row items-center justify-center"
          loading={loading}
        />
        <ImageSliderModal
          images={
            typeShowImage === "input_image"
              ? data.map((item) => item.image)
              : data.flatMap((item) => {
                  return item.activeResultImage && item.activeResultImage.image
                    ? [item.activeResultImage.image]
                    : [];
                })
          }
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setTypeShowImage(null);
          }}
          startIndex={selectedImageIndex}
        />
        <ModalSelectImageResult
          isOpen={resultImages.length > 0}
          onClose={() => setResultImages([])}
          onSave={(id) => {
            onSaveSlectImage?.(id);
            setResultImages([]);
          }}
          data={resultImages}
          isShowPrompt={typeTraining === AiWebtoonSyntheticDataType.BLoraImages ? false : true}
        />
      </>
    );
  }
);

TrainingSyntheticTable.displayName = "TrainingSyntheticTable";
