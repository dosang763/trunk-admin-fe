import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import {
  AiWebtoonSyntheticDataType,
  EAiWebtoonPrepareCharacterGeneratedImageType,
} from "@/app/constants/enumBE";
import { modalSliceActions } from "@/app/features/modal/modal";
import { useAppDispatch } from "@/app/hooks/common";
import { useCallback, useMemo } from "react";
import ModalSelectImageSynthenticData from "../components/ModalSelectImageSynthenticData";
import { TrainingSyntheticTable } from "../components/TrainingSyntheticTable";
import { useTrainingSyntheticData } from "../hooks/useTrainingSyntheticData";

const TrainingBLoraPageAddCharacter: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    loading,
    detail,
    data,
    isUploading,
    isProcessing,
    characterOptions,
    selectedCharacterId,
    typeTraining,
    openModalSelectImage,
    setOpenModalSelectImage,
    handleGenerateAll,
    handleDownloadAll,
    handleUpload,
    handleRemoveImage,
    handleEditDescription,
    handleGenerateLabel,
    handleCharacterChange,
    handleDownloadImage,
    handleBack,
    onSaveImageSelectUpload,
    prepareCharacterAll,
    onSaveSlectImage,
    characterId,
  } = useTrainingSyntheticData();

  const handleOpenConfirmDelete = useCallback(
    (id: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: (
            <div>
              Both Input and Result Image will be deleted.
              <br />
              Do you want to implement this action?
            </div>
          ),
          onActionHandler: () => handleRemoveImage(id),
          confirmText: "Confirm",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px] text-center  whitespace-pre-wrap",
        })
      );
    },
    [dispatch, handleRemoveImage]
  );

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
      ...(typeTraining === AiWebtoonSyntheticDataType.BLoraImages
        ? [
            { value: AiWebtoonSyntheticDataType.QwenImageEditImages, label: "Qwen edit images" },
            { value: AiWebtoonSyntheticDataType.FluxContextImages, label: "Flux kontext images" },
          ]
        : []),
    ],
    []
  );

  const storiesOptions = prepareCharacterAll.map((item) => ({
    value: item.id,
    label: item.name,
  }));

  const showTitle = useMemo(() => {
    switch (typeTraining) {
      case AiWebtoonSyntheticDataType.BLoraImages:
        return "B Lora";
      case AiWebtoonSyntheticDataType.FluxContextImages:
        return "Flux Kontext";
      case AiWebtoonSyntheticDataType.QwenImageEditImages:
        return "Qwen Image Edit";
      default:
        return "";
    }
  }, [typeTraining]);

  return (
    <div className="h-full pb-7 px-9">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
        Admin {">"} AI Webtoon {">"} Synthetic Data {">"} {detail?.storyName} {">"} {showTitle}
      </div>

      <div className="flex items-baseline justify-between mt-[10px] mb-[21px]">
        <div className="flex items-baseline">
          {typeTraining === AiWebtoonSyntheticDataType.BLoraImages && (
            <div className="flex items-baseline gap-2">
              <div>Select B Lora Style: </div>
              <SelectBox
                options={characterOptions}
                defaultValue={selectedCharacterId || 0}
                onChange={handleCharacterChange}
                customClassName="w-[240px] !border-[1px]"
                placeholder="Select Character"
                customLabel="overflow-hidden whitespace-nowrap text-ellipsis"
              />
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          <Button
            className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
            onClick={handleGenerateAll}
            disabled={isUploading || isProcessing || data.length === 0}
          >
            <div className="text-sm">Generate All</div>
          </Button>
          <Button
            className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
            onClick={handleDownloadAll}
            disabled={
              isUploading ||
              isProcessing ||
              !data.some((item) => Array.isArray(item.resultImages) && item.resultImages.length > 0)
            }
          >
            <div className="text-sm">Download All</div>
          </Button>
          <Button
            className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
            onClick={() => setOpenModalSelectImage(true)}
          >
            <div className="text-sm">Select Image</div>
          </Button>
          <Button
            onClick={handleUpload}
            className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
            disabled={isUploading || isProcessing}
          >
            <div className="text-sm">
              {isUploading ? (
                "Uploading..."
              ) : (
                <>
                  <span className="mr-2">+</span> Upload
                </>
              )}
            </div>
          </Button>
        </div>
      </div>

      <TrainingSyntheticTable
        data={data}
        typeTraining={typeTraining}
        loading={loading}
        handleOpenConfirmDelete={handleOpenConfirmDelete}
        handleEditDescription={handleEditDescription}
        handleGenerateLabel={handleGenerateLabel}
        handleDownloadImage={handleDownloadImage}
        isProcessing={isProcessing}
        onSaveSlectImage={onSaveSlectImage}
      />
      <div className="flex justify-center mt-10 gap-[30px]">
        <Button
          className="btn btn-primary px-3 py-[10px] rounded-lg  w-[120px] text-[14px]"
          onClick={handleBack}
        >
          Go Back
        </Button>
      </div>

      <ModalSelectImageSynthenticData
        isOpen={openModalSelectImage}
        onClose={() => setOpenModalSelectImage(false)}
        onSave={(urls) => onSaveImageSelectUpload(urls)}
        featuresOptions={featuresOptions}
        storiesOptions={storiesOptions}
        characterId={characterId}
      />
    </div>
  );
};

export default TrainingBLoraPageAddCharacter;
