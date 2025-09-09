import { Button } from "@/app/components/bases/Button";
import ModalUI from "@/app/components/bases/ModalUI";
import SelectBox from "@/app/components/bases/SelectBox";
import FolderIcon from "@/app/components/icons/FolderIcon";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import {
  AiWebtoonSyntheticDataType,
  EPrepareCharacterGeneratedColumnFilter,
} from "@/app/constants/enumBE";
import { resizeTextareaByContent } from "@/app/utils/utils";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { SyntheticDataPageService } from "../services/SyntheticDataPageService";
import { IDataResultImage } from "../types/SyntheticDataTypes";
import { debounce } from "lodash";
import { TableFilterParams } from "@/app/components/commons/Table";
import CheckImageIcon from "@/app/components/icons/CheckImageIcon";
import classNames from "classnames";

interface NewCharacterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (characterName: string) => void;
}
const defaultFilterTable = {
  page: 1,
  size: 9,
  total: 0,
};

const ModalSelectImageSynthenticData: React.FC<NewCharacterModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [storyName, setStoryName] = useState("");
  const storyNameRef = useRef<HTMLTextAreaElement>(null);
  const [data, setData] = useState<IDataResultImage[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [featureSelected, setFeatureSelected] = useState<
    EPrepareCharacterGeneratedColumnFilter | AiWebtoonSyntheticDataType
  >(AiWebtoonSyntheticDataType.QwenImageEditImages);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [filterTable, setFilterTable] = React.useState<TableFilterParams>(defaultFilterTable);
  const [selectedImageId, setSelectedImageId] = useState<number | null>(null);

  const featuresOptions = [
    {
      value: EPrepareCharacterGeneratedColumnFilter.COLLECTION_IMAGES,
      label: "Create character - new",
    },
    { value: EPrepareCharacterGeneratedColumnFilter.CUT_IMAGES, label: "Create character - cut" },
    { value: EPrepareCharacterGeneratedColumnFilter.EDIT_IMAGES, label: "Create character - edit" },
    { value: AiWebtoonSyntheticDataType.QwenImageEditImages, label: "Qwen edit images" },
    { value: AiWebtoonSyntheticDataType.FluxContextImages, label: "Flux kontext images" },
  ];
  const storiesOptions = [
    { value: "", label: "Qwen edit images" },
    { value: "", label: "Flux kontext images" },
  ];

  const fetchListSyntheticData = useCallback(
    async (showLoading: boolean, isLoadMore: boolean = false) => {
      try {
        if (showLoading) setLoading(true);
        if (isLoadMore) setIsLoadingMore(true);

        if (
          featureSelected === AiWebtoonSyntheticDataType.QwenImageEditImages ||
          featureSelected === AiWebtoonSyntheticDataType.FluxContextImages
        ) {
          const { data } = await SyntheticDataPageService.getSyntheticDataResultImages({
            page: filterTable.page || 1,
            limit: filterTable.size || 9,
            type: featureSelected,
          });

          if (isLoadMore) {
            // Nếu là load more, thêm dữ liệu vào mảng hiện tại
            setData((prev) => [...prev, ...data.data.data]);
          } else {
            // Nếu là load mới, thay thế toàn bộ dữ liệu
            setData(data.data.data);
          }

          // Cập nhật tổng số item
          setFilterTable((prev) => ({
            ...prev,
            total: data.data.total || 0,
          }));
        } else {
          setData([]);
        }
      } catch (error) {
        console.error("Error fetching synthetic data:", error);
      } finally {
        if (showLoading) setLoading(false);
        if (isLoadMore) setIsLoadingMore(false);
      }
    },
    [featureSelected, filterTable.page, filterTable.size]
  );

  useEffect(() => {
    const handleScroll = debounce(() => {
      const el = containerRef.current;
      if (!el || isLoadingMore || loading) return;

      const { scrollTop, scrollHeight, clientHeight } = el;

      if (scrollTop + clientHeight >= scrollHeight - 100) {
        setFilterTable((prev) => {
          const currentSize = prev.size ?? 0;
          const total = prev.total ?? 0;

          if (currentSize < total) {
            return {
              ...prev,
              size: currentSize + 9,
            };
          }
          return prev;
        });
      }
    }, 200);

    const el = containerRef.current;
    if (el) {
      el.addEventListener("scroll", handleScroll);
    }

    return () => {
      if (el) {
        el.removeEventListener("scroll", handleScroll);
      }
      handleScroll.cancel();
    };
  }, [isLoadingMore, loading]);

  useEffect(() => {
    // Reset filter khi feature thay đổi
    setFilterTable(defaultFilterTable);
    fetchListSyntheticData(true, false);
  }, [featureSelected]);

  useEffect(() => {
    if (filterTable.size && filterTable.size > defaultFilterTable.size) {
      fetchListSyntheticData(false, true);
    }
  }, [filterTable.size]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(storyName);
    setStoryName("");
  };

  const handleClose = () => {
    setStoryName("");
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setStoryName(e.target.value);
    if (storyNameRef.current) {
      resizeTextareaByContent(storyNameRef.current);
    }
  };

  return (
    <ModalUI isOpen={isOpen} onClose={handleClose} className="w-[1000px]">
      <div className="flex flex-col justify-center items-center m-auto">
        <div className="flex w-full gap-4">
          {/* Feature Dropdown */}
          <div className="flex gap-2 items-center">
            <label className="block text-[16px] font-bold">Select feature:</label>
            <SelectBox
              options={featuresOptions}
              defaultValue={featureSelected}
              onChange={(value) => setFeatureSelected(value.toString() as any)}
              customClassName="!w-[240px] !border-[1px]"
              placeholder="Select feature"
            />
          </div>

          {/* Character Dropdown */}
          <div className="flex gap-2 items-center">
            <label className="block text-[16px] font-bold">Select character:</label>
            <SelectBox
              options={storiesOptions}
              defaultValue={""}
              onChange={() => console.log("11111111111")}
              customClassName="!w-[240px] !border-[1px]"
              placeholder="Select story"
            />
          </div>
        </div>

        <div className="h-[calc(100vh-300px)] overflow-auto mt-10 w-full" ref={containerRef}>
          {loading ? (
            <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
              <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
            </div>
          ) : data.length > 0 ? (
            <>
              <div className="grid grid-cols-3 gap-[20px]">
                {data.map((image, index) => (
                  <div
                    className={classNames(
                      "image-select relative cursor-pointer",
                      selectedImageId === image.id ? "border-primary" : "border-[#171717/20]"
                    )}
                    key={`${image.id}-${index}`}
                    onClick={() => setSelectedImageId(image.id)}
                  >
                    <div>
                      <img src={image.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    {selectedImageId === image.id ? (
                      <div className="flex justify-center mb-[10px]">
                        <CheckImageIcon />
                      </div>
                    ) : (
                      <div className="h-[20px] mb-[10px]"></div>
                    )}
                  </div>
                ))}
              </div>
              {isLoadingMore && (
                <div className="flex justify-center items-center py-4">
                  <LoadingIcon className="!w-[32px] !h-[32px] fill-icon-dark animate-spin" />
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col justify-center items-center w-full mt-10 mb-10">
              <FolderIcon className="w-[129px]" />
              <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
            </div>
          )}
        </div>
        <div className="flex gap-4 mt-4">
          <Button
            className="btn btn-primary px-4 py-2 rounded-lg w-[124px]"
            onClick={handleSave}
            disabled={!storyName}
          >
            Done
          </Button>
          <Button
            className="btn btn-secondary px-4 py-2 rounded-lg w-[124px]"
            onClick={handleClose}
          >
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default ModalSelectImageSynthenticData;
