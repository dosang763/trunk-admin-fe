import { CharacterService } from "@/app/API/CharacterService";
import { IStatistics } from "@/app/API/CharacterService.type";
import { FileService } from "@/app/API/FileService";
import { Button } from "@/app/components/bases/Button";
import ConfigurationSection from "@/app/components/commons/ConfigurationSection";
import PageHeaderWithoutState from "@/app/components/commons/PageHeaderWithoutState";
import Table, { IColumn } from "@/app/components/commons/Table";
import CloseIcon from "@/app/components/icons/CloseIcon";
import FolderIcon from "@/app/components/icons/FolderIcon";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import TrainingIcon from "@/app/components/icons/TrainingIcon";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import ImageSliderModal from "@/app/components/modals/ImageSliderModal";
import { MAX_LIMIT } from "@/app/constants/constant";
import {
  AiWebtoonContentImageServerType,
  AiWebtoonSyntheticDataType,
  EAiWebtoonPrepareCharacterGeneratedImageType,
} from "@/app/constants/enumBE";
import { AiCharacterService } from "@/app/features/ai-webtoon/create-character/services/ListPrepareCharacterService";
import {
  IGeneratedPrepare,
  IResPrepareCharacterAllItem,
  IResSyntheticDataAllItem,
} from "@/app/features/ai-webtoon/create-character/types/ListPrepareCharacterTypes";
import ModalSelectImageSynthenticData from "@/app/features/ai-webtoon/synthetic-data/components/ModalSelectImageSynthenticData";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { resizeTextareaByContent } from "@/app/utils/utils";
import { AxiosError } from "axios";
import cn from "classnames";
import Cookies from "js-cookie";
import moment from "moment";
import type { NextPage } from "next";
import Image from "next/image";
import { useRouter } from "next/router";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
interface ImageItem {
  id: string;
  url: string;
  prompt: string | null;
  isGenerated?: boolean;
}

interface ImageItemProps {
  item: ImageItem;
  onRemove?: (id: string) => void;
  onEditDescription?: (id: string, newDescription: string) => void;
  isTraining: boolean;
}

interface TrainingTableProps {
  data: ImageItem[];
  isProcessing?: boolean;
  handleEditDescription?: (id: string, newDescription: string) => void;
  handleRemoveImage?: (id: string) => void;
  handleGenerateLabel?: (singleImageUrl?: string) => void;
  readOnly?: boolean;
  textareaRefs?: React.MutableRefObject<{ [key: string]: HTMLTextAreaElement | null }>;
  loadingRows?: { [key: string]: boolean };
  prompt?: string;
  setImages?: React.Dispatch<React.SetStateAction<ImageItem[]>>;
  hoveredRow?: string | null;
  selectedRow?: string | null;
}

const BATCH_IMG = 5;

const TrainCharacter: NextPage = () => {
  const router = useRouter();
  const { characterId } = router.query;
  const dispatch = useAppDispatch();
  const [nameCharacter, setNameCharacter] = useState<string>("...");
  const [images, setImages] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isTraining, setTraining] = useState(false);
  const [tab, setTab] = useState("Trained");
  const [idPrepCharacter, setIdPrepCharacter] = useState<number | null>(null);
  const [listGenerated, setListGenerated] = useState<IGeneratedPrepare[]>([]);
  const [isSelectModalOpen, setSelectModalOpen] = useState(false);
  const [selectedImages, setSelectedImages] = useState<ImageItem[]>([]);
  const [modalResetTrigger, setModalResetTrigger] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [prompt, setPrompt] = useState("");
  const [loadingRows, setLoadingRows] = useState<{ [key: string]: boolean }>({});
  const [prepareCharacterAll, setPrepareCharacterAll] = useState<IResPrepareCharacterAllItem[]>([]);
  const [syntheticDataAll, setSyntheticDataAll] = useState<IResSyntheticDataAllItem[]>([]);

  const handleSelectImageClick = () => {
    setSelectModalOpen(true);
  };

  const handleCloseModal = (selectedImageUrls?: string[]) => {
    setSelectModalOpen(false);
    if (selectedImageUrls && selectedImageUrls.length > 0) {
      handleProcessSelectedImages(selectedImageUrls);
    }
  };

  const handleProcessSelectedImages = async (selectedImageUrls: string[]) => {
    const newSelectedImages = selectedImageUrls.map((url) => ({
      id: uuidv4(),
      url,
      prompt: null,
    }));

    setImages((prevImages) => [...prevImages, ...newSelectedImages]);
  };

  const fetchCharacterData = useCallback(async (id: number) => {
    try {
      setLoading(true);
      const resCharacter = await CharacterService.getCharacterById(id);

      setNameCharacter(resCharacter.data?.data.name || "");
      setStatus(resCharacter.data?.data.status || "");
      const aiWebtoonPrepareCharacterId = resCharacter.data?.data?.aiWebtoonPrepareCharacter?.id;
      if (aiWebtoonPrepareCharacterId) {
        setIdPrepCharacter(aiWebtoonPrepareCharacterId);
      }
    } catch (err) {
      console.error("Error fetching character detail:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (characterId) {
      fetchCharacterData(Number(characterId));
    }
  }, [characterId, fetchCharacterData]);

  const handleUpload2 = useCallback(async () => {
    setIsUploading(true);
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = "image/jpeg, image/png";

    input.onchange = async (e: Event) => {
      const files = (e.target as HTMLInputElement).files;
      if (!files) return;

      try {
        setIsUploading(true);
        const validFiles = Array.from(files).filter((file) => {
          return file.type === "image/jpeg" || file.type === "image/png";
        });

        if (validFiles.length === 0) {
          console.error("No valid image files selected.");
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Invalid files",
              description: "Please select only JPG or PNG images.",
              type: "danger",
            })
          );
          setIsUploading(false);
          return;
        }

        const responses = (
          await Promise.all(
            Array.from(files).map(async (file) => {
              try {
                const { data } = await FileService.uploadContentImage({
                  file: file,
                  server: AiWebtoonContentImageServerType.AI_SERVER,
                });
                return data?.data;
              } catch (err) {
                console.error("Upload failed", file.name, err);
                return null;
              }
            })
          )
        ).filter((res): res is NonNullable<typeof res> => res !== null);

        const urlsSave = responses.map((key) => `${key.publicUrl}`);

        const newImages = urlsSave.map<ImageItem>((path) => ({
          id: uuidv4(),
          url: path,
          prompt: null,
        }));

        setImages((prevImages) => [...prevImages, ...newImages]);
      } catch (error) {
        console.error("Error uploading batch:", error);
      } finally {
        setIsUploading(false);
      }
    };

    input.click();
    setIsUploading(false);
  }, [dispatch]);

  const handleRemoveImage = useCallback((id: string) => {
    setImages((prevImages) => prevImages.filter((img) => img.id !== id));
    setSelectedImages((prevSelectedImages) => prevSelectedImages.filter((img) => img.id !== id));
    setModalResetTrigger((prev) => !prev);
  }, []);

  const handleEditDescription = useCallback((id: string, newDescription: string) => {
    setImages((images) =>
      images.map((img) =>
        img.id === id ? { ...img, prompt: newDescription, isGenerated: false } : img
      )
    );
  }, []);

  const handleGoBack = useCallback(() => {
    if (router.query.from === "create-character") {
      router.push("/ai-management/training-sdxl");
    } else {
      router.back();
    }
  }, [router]);

  const handleTrainAI = useCallback(async () => {
    setTraining(true);

    try {
      const r = await CharacterService.training({
        id: Number(characterId),
        data: images.map((img) => ({
          url: img.url,
          prompt: img.prompt || "",
        })),
        descriptionPrompt: prompt || "",
      });

      if (r.data.data === true) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Success",
            description:
              "You have successfully trained AI for the character with the uploaded images!",
            type: "success",
          })
        );

        // Switch to Trained tab to show new data
      } else {
        throw new Error("Training failed");
      }
    } catch (error) {
      console.error("Error training:", error);
      if (error instanceof AxiosError) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Failed",
            description: error.response?.data?.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Failed",
            description: "Training failed",
            type: "danger",
          })
        );
      }
    } finally {
      setTraining(false);
    }
  }, [characterId, dispatch, images]);

  const hasImages = useMemo(() => images.length > 0, [images]);

  const getListGenerated = useCallback(async () => {
    const res = await AiCharacterService.getListGeneratedPrepareCharacter(Number(idPrepCharacter));
    setListGenerated(res.data.data);
  }, [idPrepCharacter]);

  const getListPrepareCharacter = useCallback(async () => {
    try {
      const [resPrepareCharacter, resSyntheticData] = await Promise.all([
        AiCharacterService.getPrepareCharacterAll(),
        AiCharacterService.getSyntheticDataAll(),
      ]);

      setPrepareCharacterAll(resPrepareCharacter.data.data);
      setSyntheticDataAll(resSyntheticData.data.data);
    } catch (error) {
      console.error("Error fetching prepare character list:", error);
    }
  }, []);

  useEffect(() => {
    getListPrepareCharacter();
  }, [getListPrepareCharacter]);

  useEffect(() => {
    getListGenerated();
  }, [getListGenerated]);

  const handleGenerateLabel = useCallback(
    async (singleImageUrl?: string) => {
      if (singleImageUrl) {
        setLoadingRows((prev) => ({ ...prev, [singleImageUrl]: true }));
      } else {
        setIsProcessing(true);
      }

      try {
        const imageUrls = singleImageUrl
          ? [singleImageUrl]
          : [...images, ...selectedImages].map((img) => img.url);

        // Process images in batches
        for (let i = 0; i < imageUrls.length; i += BATCH_IMG) {
          const batch = imageUrls.slice(i, i + BATCH_IMG);

          const resPrompt = await CharacterService.generateDescriptionLabelByImages({
            images: batch,
            prompt: prompt,
          });
          const promptMap = resPrompt.data.reduce((acc, item) => {
            acc[item.url] = item.prompt;
            return acc;
          }, {} as Record<string, string>);

          setImages((prevImages) =>
            prevImages.map((img) =>
              promptMap[img.url]
                ? {
                    ...img,
                    prompt: promptMap[img.url],
                    isGenerated: true,
                  }
                : img
            )
          );
        }
      } catch (error) {
        console.error("Error generating labels:", error);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Failed",
            description: "Failed to generate labels",
            type: "danger",
          })
        );
      } finally {
        if (singleImageUrl) {
          setLoadingRows((prev) => ({ ...prev, [singleImageUrl]: false }));
        } else {
          setIsProcessing(false);
        }
      }
    },
    [images, selectedImages, prompt, dispatch]
  );

  return (
    <DefaultLayout title={"Training " + nameCharacter}>
      <PageHeaderWithoutState
        tab={tab}
        onSetTab={(tab) => setTab(tab)}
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
            handleGoBack={handleGoBack}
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
            status={status}
            prompt={prompt}
            setPrompt={setPrompt}
            handleGenerateLabel={handleGenerateLabel}
            loadingRows={loadingRows}
            setImages={setImages}
            prepareCharacterAll={prepareCharacterAll}
            syntheticDataAll={syntheticDataAll}
            setIdPrepCharacter={setIdPrepCharacter}
            idPrepCharacter={idPrepCharacter}
          />
        )}
      </div>
    </DefaultLayout>
  );
};

export default TrainCharacter;

const TrainNew = memo(
  ({
    handleUpload2,
    isUploading,
    isTraining,
    isProcessing,
    hasImages,
    handleGoBack,
    handleTrainAI,
    images,
    handleRemoveImage,
    handleEditDescription,
    listGenerated,
    isSelectModalOpen,
    handleSelectImageClick,
    handleCloseModal,
    selectedImages,
    modalResetTrigger,
    status,
    prompt,
    setPrompt,
    handleGenerateLabel,
    loadingRows,
    setImages,
    prepareCharacterAll,
    syntheticDataAll,
    setIdPrepCharacter,
    idPrepCharacter,
  }: {
    handleUpload2: () => void;
    isProcessing: boolean;
    isUploading: boolean;
    isTraining: boolean;
    hasImages: boolean;
    handleGoBack: () => void;
    handleTrainAI: () => void;
    images: ImageItem[];
    handleRemoveImage: (id: string) => void;
    handleEditDescription: (id: string, newDescription: string) => void;
    listGenerated: IGeneratedPrepare[];
    isSelectModalOpen: boolean;
    handleSelectImageClick: () => void;
    handleCloseModal: (selectedImageUrls?: string[]) => void;
    selectedImages: ImageItem[];
    modalResetTrigger: boolean;
    status: string;
    prompt: string;
    setPrompt: (value: string) => void;
    handleGenerateLabel: (singleImageUrl?: string) => void;
    loadingRows: { [key: string]: boolean };
    setImages: React.Dispatch<React.SetStateAction<ImageItem[]>>;
    prepareCharacterAll: IResPrepareCharacterAllItem[];
    syntheticDataAll: IResSyntheticDataAllItem[];
    setIdPrepCharacter: (id: number | null) => void;
    idPrepCharacter: number | null;
  }) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
      // resize textarea when component is mounted
      if (textareaRef.current) {
        resizeTextareaByContent(textareaRef.current);
      }
    }, []);

    const featuresOptions = useMemo(
      () => [
        {
          value: EAiWebtoonPrepareCharacterGeneratedImageType.COLLECTION,
          label: "Create character - new",
        },
        {
          value: EAiWebtoonPrepareCharacterGeneratedImageType.CUT,
          label: "Create character - cut",
        },
        {
          value: EAiWebtoonPrepareCharacterGeneratedImageType.EDIT,
          label: "Create character - edit",
        },
        { value: AiWebtoonSyntheticDataType.QwenImageEditImages, label: "Qwen edit images" },
        { value: AiWebtoonSyntheticDataType.FluxContextImages, label: "Flux kontext images" },
        { value: AiWebtoonSyntheticDataType.BLoraImages, label: "B lora images" },
      ],
      []
    );

    const storiesOptions = prepareCharacterAll.map((item) => ({
      value: item.id,
      label: item.name,
    }));

    const syntheticDataAllOptions = syntheticDataAll.map((item) => ({
      value: item.id,
      label: item.storyName,
    }));

    return (
      <>
        <div className="my-4 flex justify-between gap-2">
          <div className="flex gap-2">
            <textarea
              rows={3}
              ref={textareaRef}
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                resizeTextareaByContent(e.target);
              }}
              placeholder="Description Prompt"
              className="flex-grow p-3 border rounded-lg  resize-none overflow-hidden outline-none w-[1000px]"
            />
            <Button
              onClick={() => handleGenerateLabel()}
              className="btn btn-primary px-3 py-[10px] rounded-lg h-[42px] whitespace-nowrap flex gap-[5px]"
              disabled={(!hasImages && selectedImages.length === 0) || !prompt || isProcessing}
            >
              {isProcessing && (
                <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
                  <LoadingIcon className="fill-icon-disabled animate-spin" />
                </div>
              )}
              <div className="text-sm">Generate Label</div>
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleSelectImageClick}
              className="btn btn-secondary px-3 py-[10px] rounded-lg max-h-[40px]"
              disabled={isUploading || isProcessing}
            >
              <div className="text-sm">Select Image</div>
            </Button>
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
            disabled={!hasImages || isUploading || isTraining || isProcessing}
          >
            <TrainingIcon />
            <span className="ml-2">{isTraining ? "Training..." : "Train AI"}</span>
          </Button>
        </div>

        <ModalSelectImageSynthenticData
          isOpen={isSelectModalOpen}
          onClose={handleCloseModal}
          onSave={(urls) => handleCloseModal(urls)}
          featuresOptions={featuresOptions}
          storiesOptions={storiesOptions}
          syntheticDataAll={syntheticDataAllOptions}
          isChoosedSyntheticDataId={true}
        />
      </>
    );
  }
);

TrainNew.displayName = "TrainNew";

const TrainTrained = ({ characterId }: { characterId: string }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [listTraining, setListTraining] = useState<IStatistics[]>([]);
  const { user } = useAppSelector((state) => state.auth);
  const fetchListTraining = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        limit: MAX_LIMIT,
        page: 1,
        aiWebtoonCharacterId: Number(characterId),
      };
      const res = await CharacterService.getStatistics(params);
      setListTraining(res.data.data.data);
    } catch (error) {
      console.error("Error fetching story list:", error);
    } finally {
      setLoading(false);
    }
  }, [characterId]);

  const handleGoBack = () => {
    const savedPage = sessionStorage.getItem("trainingListPage");
    const size = user ? Number(Cookies.get(`perPageTraining_${user.id}`)) || 50 : 50;
    if (savedPage) {
      router.push(`/ai-management/training-flux?page=${savedPage}&size=${size}`);
    } else {
      router.push("/ai-management/training-flux");
    }
  };

  useEffect(() => {
    fetchListTraining();
  }, [fetchListTraining]);

  return (
    <>
      <div className="h-[calc(100vh-220px)] overflow-auto">
        {loading ? (
          <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
            <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
          </div>
        ) : listTraining.length > 0 ? (
          listTraining.map((item, index) => (
            <ConfigurationSection
              key={item.id}
              title={`${index + 1}) ${moment(item.createdAt).format("DD-MM-YYYY")} (Total ${
                item.images.length
              } images)`}
              isLoading={loading}
              isButtonUpdate={false}
              contentProps={{
                className: "bg-none",
              }}
            >
              <div className="flex flex-col  justify-center rounded-lg max-w-[1440px] py-2">
                <p className="font-semibold leading-[21px] text-base text-black/90 line-clamp-1 text-ellipsis !inline-block">
                  Description Prompt
                </p>
                {item.descriptionPrompt && (
                  <div className="p-3 mt-[10px] border rounded-md w-full mb-4  border-[#D9D9D9] whitespace-pre-wrap">
                    {item.descriptionPrompt}
                  </div>
                )}

                <TrainingTable
                  data={item.images.map((img) => ({
                    id: img.id,
                    url: img.url,
                    prompt: img.prompt,
                  }))}
                  readOnly={true}
                  hoveredRow={null}
                  selectedRow={null}
                />
              </div>
            </ConfigurationSection>
          ))
        ) : (
          <div className="flex flex-col justify-center items-center w-full mt-10">
            <FolderIcon className="w-[129px]" />
            <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
          </div>
        )}
      </div>
      <div className="flex justify-center mt-[30px] gap-[30px]">
        <Button
          className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px]"
          onClick={() => {
            router.back();
          }}
        >
          Go Back
        </Button>
      </div>
    </>
  );
};

const TrainingTable = memo(
  ({
    data,
    isProcessing = false,
    handleEditDescription,
    handleRemoveImage,
    handleGenerateLabel,
    readOnly = false,
    textareaRefs,
    loadingRows,
    prompt,
    setImages,
    hoveredRow,
    selectedRow,
  }: TrainingTableProps) => {
    const localTextareaRefs = useRef<{ [key: string]: HTMLTextAreaElement | null }>({});
    const refs = textareaRefs || localTextareaRefs;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

    const handleResizeHeight = (element: HTMLTextAreaElement) => {
      if (element) {
        element.style.height = "auto"; // Reset height
        element.style.height = `${element.scrollHeight}px`; // Set to scrollHeight
      }
    };

    useEffect(() => {
      data.forEach((item) => {
        const textarea = refs.current[item.id];
        if (textarea) {
          handleResizeHeight(textarea);
        }
      });
    }, [data, refs]);

    const columns: IColumn<ImageItem>[] = useMemo(
      () => [
        {
          title: "No.",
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
                {/* <Image
                  src={item.url || ""}
                  alt=""
                  width={100}
                  height={100}
                  className="object-cover rounded"
                /> */}

                <div
                  className="w-[100px] h-[100px] bg-cover bg-center bg-no-repeat"
                  style={{ backgroundImage: `url(${item.url})` }}
                />
              </div>
            );
          },
          customClassTd: "w-[100px]",
        },
        {
          title: "Description Label",
          render: (_text, item) => {
            if (!item) return null;
            return (
              <div className="font-normal w-full">
                {readOnly ? (
                  <div className="w-full p-2 bg-gray-100 border rounded whitespace-pre-wrap">
                    {item?.prompt || ""}
                  </div>
                ) : (
                  <textarea
                    ref={(el) => (refs.current[item?.id || ""] = el)}
                    value={item?.prompt || ""}
                    onChange={(e) => {
                      if (item && handleEditDescription && setImages) {
                        handleEditDescription(item.id, e.target.value);

// Mark image as edited but only enable if it was previously generated
                        if (item.isGenerated && setImages) {
                          setImages((images) =>
                            images.map((img) =>
                              img.id === item.id ? { ...img, isGenerated: true } : img
                            )
                          );
                        }
                        resizeTextareaByContent(e.target);
                      }
                    }}
                    rows={3}
                    className={cn(
                      "w-full p-2 border rounded resize-none outline-none overflow-hidden font-normal"
                    )}
                  />
                )}
              </div>
            );
          },
        },
        {
          title: "",
          renderHeader: () => {
            return (
              <>
                {!readOnly && (
                  <div className="text-center">
                    <p>Re-generate</p>
                  </div>
                )}
              </>
            );
          },
          width: "120px",
          render: (_text, item) => {
            if (!item) return null;
            const isPromptEmpty = !prompt?.trim(); // Description Prompt is empty
            const isGenerating = loadingRows?.[item.url]; // Description Label is generating
            const wasGenerated = item.isGenerated; // Whether the image was generated before
            const isEdited = item.isGenerated && item.prompt?.trim() !== ""; // Check if user edited

            const canRegenerate = wasGenerated || isEdited; // Enable if generated before or edited

            return (
              <>
                {!readOnly && (
                  <Button
                    onClick={() => item && handleGenerateLabel?.(item.url)}
                    className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
                    disabled={isPromptEmpty || !canRegenerate || isGenerating || isProcessing}
                  >
                    {isGenerating ? (
                      <LoadingIcon className="w-5 h-5 animate-spin" />
                    ) : (
                      "Re-generate"
                    )}
                  </Button>
                )}
              </>
            );
          },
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
      [
        readOnly,
        refs,
        handleEditDescription,
        setImages,
        prompt,
        loadingRows,
        isProcessing,
        handleGenerateLabel,
        handleRemoveImage,
      ]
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
          hoveredRow={hoveredRow ? Number(hoveredRow) : null}
          selectedRow={selectedRow ? Number(selectedRow) : null}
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

const MemoizedImageItem = memo(
  ({
    item,
    onRemove,
    onEditDescription,
    isTraining,
    readOnly = false,
  }: ImageItemProps & { isTraining: boolean; readOnly?: boolean }) => {
    console.count("render...");

    const isLoading = item.prompt === null;
    const isEmpty = item.prompt?.trim() === "";

    return (
      <div className="relative bg-gray-50 rounded-lg overflow-hidden shadow-md w-full max-w-[250px]">
        <Image
          src={item.url}
          alt={""}
          width={250}
          height={250}
          className="w-full h-40 object-cover rounded-t-lg"
        />
        {!isTraining && !readOnly && (
          <div
            className="absolute self-end h-icon-sm w-icon-sm top-[13px] right-[13px] cursor-pointer"
            onClick={() => onRemove?.(item.id)}
          >
            <CloseIcon className="fill-icon" />
          </div>
        )}
        <div className="p-[10px] flex flex-col gap-[8px] self-stretch relative w-full">
          <p className="font-semibold leading-[21px] text-base text-black/90 line-clamp-1 text-ellipsis !inline-block">
            Description Label
          </p>
          <textarea
            rows={5}
            className={cn(
              "w-full mb-2 border p-[5px] rounded-lg resize-none outline-none",
              isEmpty && "border-red-500",
              readOnly && "bg-gray-100"
            )}
            disabled={readOnly}
            value={item.prompt as string}
            onChange={(e) => {
              if (!readOnly) onEditDescription?.(item.id, e.target.value);
            }}
          />
        </div>
      </div>
    );
  }
);

MemoizedImageItem.displayName = "MemoizedImageItem";
