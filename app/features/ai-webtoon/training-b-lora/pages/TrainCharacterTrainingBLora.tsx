import PageHeaderWithoutState from "@/app/components/commons/PageHeaderWithoutState";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import { TrainNew } from "../components/TrainNew";
import { TrainTrained } from "../components/TrainTrained";
import { useTrainingBLora } from "../hooks/useTrainingBLora";

const TrainCharacterTrainingBLora: React.FC = () => {
  const {
    nameCharacter,
    images,
    loading,
    isUploading,
    isTraining,
    tab,
    listGenerated,
    isSelectModalOpen,
    selectedImages,
    modalResetTrigger,
    isProcessing,
    prompt,
    loadingRows,
    prepareCharacterAll,
    idPrepCharacter,
    hasImages,
    handleTabChange,
    handleSelectImageClick,
    handleCloseModal,
    handleUpload2,
    handleRemoveImage,
    handleEditDescription,
    handleTrainAI,
    handleGenerateLabel,
    setPrompt,
    setImages,
    setIdPrepCharacter,
    characterId,
  } = useTrainingBLora();

  return (
    <>
      <PageHeaderWithoutState
        tab={tab}
        onSetTab={handleTabChange}
        tabOptions={[
          { label: "Trained", value: "Trained" },
          { label: "New", value: "New" },
        ]}
        additionalClass="mt-0"
        pageTitle={
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
            Admin {">"} AI Webtoon {">"} Training {">"} Training {nameCharacter}
          </div>
        }
      />

      <div className="h-full  px-9">
        {loading ? (
          <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
            <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
          </div>
        ) : tab === "Trained" ? (
          <TrainTrained characterId={characterId as string} />
        ) : (
          <TrainNew
            handleUpload2={handleUpload2}
            isUploading={isUploading}
            isTraining={isTraining}
            hasImages={hasImages}
            handleTrainAI={handleTrainAI}
            images={images}
            handleRemoveImage={handleRemoveImage}
            handleEditDescription={handleEditDescription}
            listGenerated={listGenerated}
            isSelectModalOpen={isSelectModalOpen}
            handleSelectImageClick={handleSelectImageClick}
            handleCloseModal={handleCloseModal}
            selectedImages={selectedImages}
            modalResetTrigger={modalResetTrigger}
            isProcessing={isProcessing}
            prompt={prompt}
            setPrompt={setPrompt}
            handleGenerateLabel={handleGenerateLabel}
            loadingRows={loadingRows}
            setImages={setImages}
            prepareCharacterAll={prepareCharacterAll}
            setIdPrepCharacter={setIdPrepCharacter}
            idPrepCharacter={idPrepCharacter}
          />
        )}
      </div>
    </>
  );
};

export default TrainCharacterTrainingBLora;
