import { Button } from "@/app/components/bases/Button";
import TrainingIcon from "@/app/components/icons/TrainingIcon";
import { useAppSelector } from "@/app/hooks/common";
import { resizeTextareaByContent } from "@/app/utils/utils";
import Cookies from "js-cookie";
import { useRouter } from "next/router";
import { memo, useEffect, useRef } from "react";
import { ImageItem } from "../hooks/useTrainingBLora";
import { TrainingTable } from "./TrainingTable";

interface TrainNewProps {
  handleUpload2: () => void;
  isUploading: boolean;
  isTraining: boolean;
  hasImages: boolean;
  handleTrainAI: () => void;
  images: ImageItem[];
  handleRemoveImage: (id: string) => void;
  handleEditDescription: (id: string, newDescription: string) => void;
  listGenerated: any[];
  isSelectModalOpen: boolean;
  handleSelectImageClick: () => void;
  handleCloseModal: (selectedImageUrls?: string[]) => void;
  selectedImages: ImageItem[];
  modalResetTrigger: boolean;
  isProcessing: boolean;
  prompt: string;
  setPrompt: (value: string) => void;
  handleGenerateLabel: (singleImageUrl?: string) => void;
  loadingRows: { [key: string]: boolean };
  setImages: React.Dispatch<React.SetStateAction<ImageItem[]>>;
  prepareCharacterAll: any[];
  setIdPrepCharacter: (id: number | null) => void;
  idPrepCharacter: number | null;
}

export const TrainNew = memo(
  ({
    handleUpload2,
    isUploading,
    isTraining,
    isProcessing,
    hasImages,
    handleTrainAI,
    images,
    handleRemoveImage,
    handleEditDescription,
    selectedImages,
    prompt,
    setPrompt,
    handleGenerateLabel,
    loadingRows,
    setImages,
  }: TrainNewProps) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const router = useRouter();
    const { user } = useAppSelector((state) => state.auth);

    useEffect(() => {
      if (textareaRef.current) {
        resizeTextareaByContent(textareaRef.current);
      }
    }, []);

    const handleGoBack = () => {
      const savedPage = sessionStorage.getItem("trainingListPage");
      const size = user && user.id ? Number(Cookies.get(`perPageTraining_${user.id}`)) || 50 : 50;
      if (savedPage) {
        router.push(`/ai-management/training-b-lora?page=${savedPage}&size=${size}`);
      } else {
        router.push("/ai-management/training-b-lora");
      }
    };

    return (
      <>
        <div className="my-4 flex justify-between gap-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="input-instance-prompt" className="font-bold">
              Instance Prompt
            </label>
            <textarea
              id="input-instance-prompt"
              rows={3}
              ref={textareaRef}
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                resizeTextareaByContent(e.target);
              }}
              placeholder="Instance Prompt"
              className="flex-grow p-3 border rounded-lg  resize-none overflow-hidden outline-none w-[1000px]"
            />
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleUpload2}
              className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] "
              disabled={isUploading || isTraining || isProcessing}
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

        <TrainingTable
          data={[...images, ...selectedImages]}
          isProcessing={isProcessing}
          handleEditDescription={handleEditDescription}
          handleRemoveImage={handleRemoveImage}
          handleGenerateLabel={handleGenerateLabel}
          loadingRows={loadingRows}
          prompt={prompt}
          setImages={setImages}
        />

        <div className="flex justify-center mt-[30px] gap-[30px] mb-[30px]">
          <Button
            className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px]"
            onClick={handleGoBack}
          >
            Go Back
          </Button>
          <Button
            className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] flex items-center justify-center"
            onClick={handleTrainAI}
            disabled={!hasImages || isUploading || isTraining || isProcessing || !prompt.trim()}
          >
            <TrainingIcon />
            <span className="ml-2">{isTraining ? "Training..." : "Train AI"}</span>
          </Button>
        </div>
      </>
    );
  }
);

TrainNew.displayName = "TrainNew";
