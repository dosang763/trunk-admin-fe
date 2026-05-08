import { Button } from "@/app/components/bases/Button";
import ModalUI from "@/app/components/bases/ModalUI";
import SelectBox from "@/app/components/bases/SelectBox";
import CheckImageIcon from "@/app/components/icons/CheckImageIcon";
import FolderIcon from "@/app/components/icons/FolderIcon";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import {
  AiWebtoonSyntheticDataType,
  EAiWebtoonPrepareCharacterGeneratedImageType,
} from "@/app/constants/enumBE";
import classNames from "classnames";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { useModalState } from "../hooks/useModalState";
import { useSyntheticDataImages } from "../hooks/useSyntheticDataImages";

interface NewCharacterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (imageUrls: string[]) => void;
  featuresOptions: any[];
  storiesOptions: any[];
  syntheticDataAll?: any[];
  maxSelection?: number;
  isChoosedSyntheticDataId?: boolean;
  characterId?: number;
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
    AiWebtoonSyntheticDataType.BLoraImages,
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
  featuresOptions,
  storiesOptions,
  maxSelection = Infinity,
  isChoosedSyntheticDataId = false,
  syntheticDataAll,
  characterId,
}) => {
  const [filterTable, setFilterTable] = useState(defaultFilterTable);
  const {
    selectedImageIds,
    setSelectedImageIds,
    featureSelected,
    setFeatureSelected,
    characterSelectedId,
    setCharacterSelectedId,
  } = useModalState();

  const { data, loading, isLoadingMore, total, fetchListSyntheticData, setData } =
    useSyntheticDataImages({
      featureSelected,
      characterSelectedId,
      page: filterTable.page,
      size: filterTable.size,
      isChoosedSyntheticDataId,
      characterId,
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
  }, [featureSelected, characterSelectedId]);

  useEffect(() => {
    if (filterTable.size > defaultFilterTable.size) {
      fetchListSyntheticData(false, true);
    }
  }, [filterTable.size]);

  const handleSave = useCallback(() => {
    const selectedImages = data.filter((i) => selectedImageIds.includes(i.id));
    onSave(selectedImages.map((img) => img.image));
    onClose();
  }, [onSave, selectedImageIds, data]);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  useEffect(() => {
    setSelectedImageIds([]);
    setCharacterSelectedId("");
    setData([]);
    setFilterTable(defaultFilterTable);
    setFeatureSelected(EAiWebtoonPrepareCharacterGeneratedImageType.COLLECTION);
  }, [isOpen]);

  const handleFeatureChange = useCallback(
    (value: string) => {
      const newFeature = value as any;
      setSelectedImageIds([]);
      if (isImageEditType(newFeature)) {
        setCharacterSelectedId("");
      } else if (!characterSelectedId && isCharacterType(newFeature)) {
        setCharacterSelectedId("");
      }

      setFeatureSelected(newFeature);
    },
    [characterSelectedId]
  );

  const handleCharacterChange = useCallback((value: string) => {
    setCharacterSelectedId(value as any);
    setSelectedImageIds([]);
  }, []);

  const handleImageSelect = useCallback(
    (imageId: number) => {
      setSelectedImageIds((prev) => {
        if (prev.includes(imageId)) {
          return prev.filter((id) => id !== imageId);
        }

        if (prev.length < maxSelection) {
          return [...prev, imageId];
        }

        return prev;
      });
    },
    [maxSelection]
  );

  const optonsCharacter = useMemo(() => {
    if (isChoosedSyntheticDataId) {
      switch (featureSelected) {
        case EAiWebtoonPrepareCharacterGeneratedImageType.COLLECTION:
          return storiesOptions;
        case EAiWebtoonPrepareCharacterGeneratedImageType.CUT:
          return storiesOptions;
        case EAiWebtoonPrepareCharacterGeneratedImageType.EDIT:
          return storiesOptions;
        case AiWebtoonSyntheticDataType.FluxContextImages:
          return syntheticDataAll;
        case AiWebtoonSyntheticDataType.BLoraImages:
          return syntheticDataAll;
        case AiWebtoonSyntheticDataType.QwenImageEditImages:
          return syntheticDataAll;
        default:
          return [];
      }
    } else {
      return storiesOptions;
    }
  }, [
    syntheticDataAll,
    featuresOptions,
    storiesOptions,
    isChoosedSyntheticDataId,
    featureSelected,
  ]);

  const isCharacterDisabled = useMemo(
    () => !isChoosedSyntheticDataId && isImageEditType(featureSelected),
    [featureSelected]
  );

  const characterClassName = useMemo(
    () =>
      classNames(
        "!min-w-[240px] !border-[1px] overflow-hidden !max-w-[300px]",
        isCharacterDisabled && "!cursor-default opacity-50"
      ),
    [isCharacterDisabled]
  );

  const isValidFeature = Object.values(AiWebtoonSyntheticDataType).includes(
    featureSelected as AiWebtoonSyntheticDataType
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
          {!isCharacterDisabled && (
            <div className="flex gap-2 items-center">
              <label className="block text-[16px] font-bold">
                {isValidFeature ? "Select story" : "Select character"}:
              </label>
              <SelectBox
                options={optonsCharacter || []}
                onChange={(value) => handleCharacterChange(value.toString())}
                customClassName={characterClassName}
                placeholder={isValidFeature ? "Select story" : "Select character"}
                disabled={isCharacterDisabled}
              />
            </div>
          )}
        </div>

        <div className="h-[calc(100vh-400px)] overflow-auto mt-10 w-full" ref={containerRef}>
          {loading ? (
            <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
              <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
            </div>
          ) : data.length > 0 ? (
            <>
              <div className="grid grid-cols-3 gap-[20px]">
                {data.map((image, index) => {
                  const isSelected = selectedImageIds?.includes(image.id);
                  const isSelectable = isSelected || selectedImageIds?.length < maxSelection;

                  return (
                    <div
                      className={`image-select relative cursor-pointer ${
                        isSelectable ? "" : "opacity-50"
                      }`}
                      key={image.createdAt + "-" + image.id + image.image + "-" + index}
                      onClick={() => isSelectable && handleImageSelect(image.id)}
                    >
                      <div
                        className={classNames(
                          "border-2 rounded p-1 transition-colors",
                          isSelected
                            ? "border-primary shadow-md"
                            : "border-transparent hover:border-gray-300"
                        )}
                      >
                        <img src={image.image} alt="" className="w-full object-cover rounded" />
                      </div>
                      <div className="h-6 flex justify-center mt-1">
                        {isSelected && <CheckImageIcon />}
                      </div>
                    </div>
                  );
                })}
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
            disabled={selectedImageIds.length === 0}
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
