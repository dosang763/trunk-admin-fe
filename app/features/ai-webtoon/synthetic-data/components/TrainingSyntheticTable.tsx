import { Button } from "@/app/components/bases/Button";
import Table, { IColumn } from "@/app/components/commons/Table";
import DeleteOutlineIcon from "@/app/components/icons/DeleteOutlineIcon";
import ImageSliderModal from "@/app/components/modals/ImageSliderModal";
import { AiWebtoonSyntheticDataType } from "@/app/constants/enumBE";
import { resizeTextareaByContent } from "@/app/utils/utils";
import classNames from "classnames";
import Image from "next/image";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { ISyntheticDataImagesItem } from "../types/SyntheticDataTypes";
import { debounce } from "lodash";

interface TrainingSyntheticTableProps {
  data: ISyntheticDataImagesItem[];
  isProcessing?: boolean;
  handleEditDescription?: (id: string, newDescription: string) => void;
  handleOpenConfirmDelete?: (id: string) => void;
  handleGenerateLabel?: (uuid: string) => void;
  loadingRows?: { [key: string]: boolean };
  prompt?: string;
  typeTraining: AiWebtoonSyntheticDataType;
  handleDownloadImage: (imageUrl: string) => void;
  loading?: boolean;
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
  }: TrainingSyntheticTableProps) => {
    const localTextareaRefs = useRef<{ [key: string]: HTMLTextAreaElement | null }>({});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [typeShowImage, setTypeShowImage] = useState<"input_image" | "result_image" | null>(null);

    useEffect(() => {
      data.forEach((item) => {
        const textarea = localTextareaRefs.current[item.uuid];
        if (textarea) {
          resizeTextareaByContent(textarea);
        }
      });
    }, [data]);

    const handleClick = debounce((uuid: string) => {
      handleGenerateLabel?.(uuid);
    }, 1000);

    const columnsFluxKontext: IColumn<ISyntheticDataImagesItem>[] = useMemo(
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
              </div>
            );
          },
        },
        {
          title: "Prompt",
          render: (_text, item, index) => {
            if (!item) return null;
            return (
              <div className="flex flex-col gap-4">
                <textarea
                  ref={(el) => (localTextareaRefs.current[item?.uuid || ""] = el)}
                  value={item?.prompt || ""}
                  onChange={(e) => {
                    if (item && handleEditDescription) {
                      handleEditDescription(item.uuid, e.target.value);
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
                    onClick={() => handleClick(item?.uuid)}
                    disabled={isProcessing || item.status === "generating"}
                  >
                    {item.status === "generating" ? "Generating..." : "Generate"}
                  </Button>
                </div>
              </div>
            );
          },
        },
        {
          title: "Result Image",
          render: (_text, item, index) => {
            if (!item || item?.resultImages?.length === 0) return null;
            return (
              <div className="flex items-center gap-5">
                <div
                  className="cursor-pointer w-[150px]"
                  onClick={() => {
                    setSelectedImageIndex(Number(index));
                    setTypeShowImage("result_image");
                    setIsModalOpen(true);
                  }}
                >
                  <Image
                    src={item.resultImages?.[0]?.image || ""}
                    alt=""
                    width={150}
                    height={150}
                    className="object-cover rounded"
                  />
                </div>
                <Button
                  className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
                  onClick={() =>
                    handleDownloadImage(item.resultImages?.[0]?.image.toString() || "")
                  }
                >
                  Download
                </Button>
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
                <Button onClick={() => handleOpenConfirmDelete?.(item.uuid)}>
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
      ]
    );

    const columnsBLora: IColumn<ISyntheticDataImagesItem>[] = useMemo(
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

                <Button
                  className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
                  onClick={() => handleClick(item?.uuid)}
                  disabled={isProcessing || item.status === "generating"}
                >
                  {item.status === "generating" ? "Generating..." : "Generate"}
                </Button>
              </div>
            );
          },
        },
        {
          title: "Result Image",
          render: (_text, item, index) => {
            if (!item || item?.resultImages?.length === 0) return null;
            return (
              <div className="flex items-center gap-5">
                <div
                  className="cursor-pointer w-[150px]"
                  onClick={() => {
                    setSelectedImageIndex(Number(index));
                    setTypeShowImage("result_image");
                    setIsModalOpen(true);
                  }}
                >
                  <Image
                    src={item.resultImages?.[0]?.image || ""}
                    alt=""
                    width={150}
                    height={150}
                    className="object-cover rounded"
                  />
                </div>
                <Button
                  className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
                  onClick={() =>
                    handleDownloadImage(item.resultImages?.[0]?.image.toString() || "")
                  }
                >
                  Download
                </Button>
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
                <Button onClick={() => handleOpenConfirmDelete?.(item.uuid)}>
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
      ]
    );

    const columnsQwenImageEdit: IColumn<ISyntheticDataImagesItem>[] = useMemo(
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
              </div>
            );
          },
        },
        {
          title: "Prompt",
          render: (_text, item, index) => {
            if (!item) return null;
            return (
              <div className="flex flex-col gap-4">
                <textarea
                  ref={(el) => (localTextareaRefs.current[item?.uuid || ""] = el)}
                  value={item?.prompt || ""}
                  onChange={(e) => {
                    if (item && handleEditDescription) {
                      handleEditDescription(item.uuid, e.target.value);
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
                    onClick={() => handleClick(item?.uuid)}
                    disabled={isProcessing || item.status === "generating"}
                  >
                    {item.status === "generating" ? "Generating..." : "Generate"}
                  </Button>
                </div>
              </div>
            );
          },
        },
        {
          title: "Result Image",
          render: (_text, item, index) => {
            if (!item || item?.resultImages?.length === 0) return null;
            return (
              <div className="flex items-center gap-5">
                <div
                  className="cursor-pointer w-[150px]"
                  onClick={() => {
                    setSelectedImageIndex(Number(index));
                    setTypeShowImage("result_image");
                    setIsModalOpen(true);
                  }}
                >
                  <Image
                    src={item.resultImages?.[0]?.image || ""}
                    alt=""
                    width={150}
                    height={150}
                    className="object-cover rounded"
                  />
                </div>
                <Button
                  className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
                  onClick={() =>
                    handleDownloadImage(item.resultImages?.[0]?.image.toString() || "")
                  }
                >
                  Download
                </Button>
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
                <Button onClick={() => handleOpenConfirmDelete?.(item.uuid)}>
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
      ]
    );

    return (
      <>
        <Table
          columns={
            typeTraining === AiWebtoonSyntheticDataType.BLoraImages
              ? columnsBLora
              : typeTraining === AiWebtoonSyntheticDataType.FluxContextImages
              ? columnsFluxKontext
              : columnsQwenImageEdit
          }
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
              : data.map((item) => item.resultImages?.[0]?.image || "")
          }
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setTypeShowImage(null);
          }}
          startIndex={selectedImageIndex}
        />
      </>
    );
  }
);

TrainingSyntheticTable.displayName = "TrainingSyntheticTable";
