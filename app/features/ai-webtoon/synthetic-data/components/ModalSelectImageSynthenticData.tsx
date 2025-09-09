import { Button } from "@/app/components/bases/Button";
import ModalUI from "@/app/components/bases/ModalUI";
import SelectBox from "@/app/components/bases/SelectBox";
import CheckImageIcon from "@/app/components/icons/CheckImageIcon";
import FolderIcon from "@/app/components/icons/FolderIcon";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import {
  AiWebtoonSyntheticDataType,
  EAiBaseModelPrepareCharacterGenerateCollectionImages,
  EAiWebtoonPrepareCharacterGeneratedImageType,
} from "@/app/constants/enumBE";
import classNames from "classnames";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { useModalState } from "../hooks/useModalState";
import { useSyntheticDataImages } from "../hooks/useSyntheticDataImages";

interface NewCharacterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (imageUrl: string) => void;
}

const defaultFilterTable = {
  page: 1,
  size: 9,
  total: 0,
};

const isImageEditType = (type: any): boolean =>
  [
    AiWebtoonSyntheticDataType.QwenImageEditImages,
    AiWebtoonSyntheticDataType.FluxContextImages,
  ].includes(type);

const isCharacterType = (type: any): boolean =>
  [
    EAiWebtoonPrepareCharacterGeneratedImageType.COLLECTION,
    EAiWebtoonPrepareCharacterGeneratedImageType.CUT,
    EAiWebtoonPrepareCharacterGeneratedImageType.EDIT,
  ].includes(type);

const ModalSelectImageSynthenticData: React.FC<NewCharacterModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [filterTable, setFilterTable] = useState(defaultFilterTable);
  const {
    selectedImageId,
    setSelectedImageId,
    featureSelected,
    setFeatureSelected,
    characterSelected,
    setCharacterSelected,
  } = useModalState();

  const { data, loading, isLoadingMore, total, fetchListSyntheticData } = useSyntheticDataImages({
    featureSelected,
    characterSelected,
    page: filterTable.page,
    size: filterTable.size,
  });

  const handleLoadMore = useCallback(() => {
    setFilterTable((prev) => (prev.size < total ? { ...prev, size: prev.size + 9 } : prev));
  }, [total]);

  const containerRef = useInfiniteScroll({
    isLoadingMore,
    loading,
    onLoadMore: handleLoadMore,
  });

  useEffect(() => {
    setFilterTable(defaultFilterTable);
    fetchListSyntheticData(true, false);
  }, [featureSelected, characterSelected]);

  useEffect(() => {
    if (filterTable.size > defaultFilterTable.size) {
      fetchListSyntheticData(false, true);
    }
  }, [filterTable.size]);

  const handleSave = useCallback(() => {
    onSave(data.filter((i) => i.id === selectedImageId)[0].image);
    onClose();
  }, [onSave, selectedImageId, data]);

  const handleClose = useCallback(() => {
    setSelectedImageId(null);
    onClose();
  }, [onClose]);

  const handleFeatureChange = useCallback(
    (value: string) => {
      const newFeature = value as any;
      setSelectedImageId(null);
      if (isImageEditType(newFeature)) {
        setCharacterSelected("");
      } else if (!characterSelected && isCharacterType(newFeature)) {
        setCharacterSelected(EAiBaseModelPrepareCharacterGenerateCollectionImages.QWEN);
      }

      setFeatureSelected(newFeature);
    },
    [characterSelected]
  );

  const handleCharacterChange = useCallback((value: string) => {
    setCharacterSelected(value as any);
    setSelectedImageId(null);
  }, []);

  // Memoized options và điều kiện
  const featuresOptions = useMemo(
    () => [
      {
        value: EAiWebtoonPrepareCharacterGeneratedImageType.COLLECTION,
        label: "Create character - new",
      },
      { value: EAiWebtoonPrepareCharacterGeneratedImageType.CUT, label: "Create character - cut" },
      {
        value: EAiWebtoonPrepareCharacterGeneratedImageType.EDIT,
        label: "Create character - edit",
      },
      { value: AiWebtoonSyntheticDataType.QwenImageEditImages, label: "Qwen edit images" },
      { value: AiWebtoonSyntheticDataType.FluxContextImages, label: "Flux kontext images" },
    ],
    []
  );

  const storiesOptions = useMemo(
    () => [
      {
        value: EAiBaseModelPrepareCharacterGenerateCollectionImages.QWEN,
        label: "Qwen edit images",
      },
      {
        value: EAiBaseModelPrepareCharacterGenerateCollectionImages.FLUX,
        label: "Flux kontext images",
      },
    ],
    []
  );

  const isCharacterDisabled = useMemo(() => isImageEditType(featureSelected), [featureSelected]);

  const characterClassName = useMemo(
    () =>
      classNames("!w-[240px] !border-[1px]", isCharacterDisabled && "!cursor-default opacity-50"),
    [isCharacterDisabled]
  );

  if (!isOpen) return null;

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
              onChange={(value) => handleFeatureChange(value.toString())}
              customClassName="!w-[240px] !border-[1px]"
              placeholder="Select feature"
            />
          </div>

          {/* Character Dropdown */}
          <div className="flex gap-2 items-center">
            <label className="block text-[16px] font-bold">Select character:</label>
            <SelectBox
              options={storiesOptions}
              defaultValue={characterSelected}
              onChange={(value) => handleCharacterChange(value.toString())}
              customClassName={characterClassName}
              placeholder="Select story"
              disabled={isCharacterDisabled}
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
                {data.map((image) => (
                  <div
                    className="image-select relative cursor-pointer"
                    key={image.id}
                    onClick={() => setSelectedImageId(image.id)}
                  >
                    <div
                      className={classNames(
                        "border-2 rounded p-1 transition-colors",
                        selectedImageId === image.id
                          ? "border-primary shadow-md"
                          : "border-transparent hover:border-gray-300"
                      )}
                    >
                      <img src={image.image} alt="" className="w-full object-cover rounded" />
                    </div>
                    <div className="h-6 flex justify-center mt-1">
                      {selectedImageId === image.id && <CheckImageIcon />}
                    </div>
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
            disabled={!selectedImageId}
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
