import axios from "axios";
import BigNumber from "bignumber.js";
import classNames from "classnames";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { HTMLAttributes, memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { Status } from "../API/AIChapterService.type";
import { AIChapterService3 } from "../API/AIChapterService3";
import {
  AIWebtoonStory,
  Character3,
  Cut,
  EAiBaseModelGenImageType,
  EAiFrameImageSize3Type,
  IBorderConfig,
  Image as ImportedImage,
} from "../API/AIChapterService3.type";
import { AiImage3Service } from "../API/AIGenImage3";
import { CharacterImages3 } from "../API/AIGenImage3.type";
import { Character } from "../API/CharacterService.type";
import { StoryService } from "../API/StoryService";
import { EAiFrameImageSizeType, EAiGenPromptByDescriptionType } from "../constants/enumBE";
import { SceneConstant } from "../constants/scene";
import { preview3Actions } from "../features/ai-webtoon/preview3/preview3Slice";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../hooks/common";
import { useDanbooruPromptByCut } from "../hooks/useDanbooruPromptByCut";
import useOutsideClick from "../hooks/useOutsideClick";
import { deFormatCommaNumber, formatCommaNumber } from "../utils/number";
import { downloadImageFromUrl } from "../utils/utils";
import { isEmpty } from "../utils/validate";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import SelectMultiple from "./bases/SelectMultiple";
import SwitchButton from "./bases/SwitchButton";
import DetailCharacterModal from "./DetailCharacterModal";
import CloseIcon from "./icons/CloseIcon";
import EditBubble from "./icons/EditBuble";
import LoadingIcon from "./icons/LoadingIcon";
import MinusIconSx from "./icons/MinusIconSx";
import ModalSelectImage3 from "./icons/ModalSelectImage3";
import RandomIcon from "./icons/RandomIcon";
import { FontSettings } from "./ListChapById3";
import ModalDownImage from "./ModalDownImage";
import AddCharacterInCutModal from "./modals/AddCharacterInCutModal";
import AnnoucementModal from "./modals/ConfirmModal";
import { BubbleDetail } from "./modals/modal-edit-bubble3/Bubbles3";
import { IImageState } from "./modals/modal-edit-bubble3/EditArea";
// import ModalEditBubble from "./modals/modal-edit-bubble3/ModalEditBubble";
import InpaintNormalModal from "./modals/modal-image3/InpaintNormalModal";
import SketchModal from "./modals/modal-image3/SketchModal";
import GenGPUModal from "./modals/modal-image3/GenGPUModal";
import ModalKO from "./modals/ModalKO";
import { MAX_SEED_NUMBER } from "../constants/constant";

const Scene3 = dynamic(() => import("./modals/modal-edit-bubble3/Scene3"), { ssr: false });
const ModalEditBubble = dynamic(() => import("./modals/modal-edit-bubble3/ModalEditBubble"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-screen">
      <LoadingIcon className="animate-spin" />
    </div>
  ),
});

const IMAGE_SIZE_OPTIONS = [
  { label: "Default", value: EAiFrameImageSize3Type.DEFAULT },
  { label: "Vertical", value: EAiFrameImageSize3Type.VERTICAL },
  { label: "Horizontal Right", value: EAiFrameImageSize3Type.HORIZONTAL_RIGHT },
  { label: "Horizontal Left", value: EAiFrameImageSize3Type.HORIZONTAL_LEFT },
] as const;

const BASE_MODEL_OPTIONS = [
  { label: "Flux Normal", value: EAiBaseModelGenImageType.FLUX_NORMAL },
  { label: "Flux Adult", value: EAiBaseModelGenImageType.FLUX_ADULT },
  { label: "Animagine XL 4.0 opt", value: EAiBaseModelGenImageType.SDXL_4_OPT },
  { label: "Dreambooth", value: EAiBaseModelGenImageType.DREAM_BOOTH },
] as const;

type ImageSizeType = EAiFrameImageSize3Type;

const SceneFrameItem3 = memo(
  ({
    index,
    item,
    listCharacter,
    onStopGenerate,
    onChange,
    onSave,
    onGen,
    fetchListFrame,
    onDelete,
    useCharacter,
    stoppingIndices,
    uploadedEffectsRef,
    fontSettings,
    chapterId,
    id,
    allCharactersCombined,
    characterFlux,
    aiWebtoonStory,
    configBorderDefault,
    ...props
  }: {
    index: number;
    id: string;
    item: Cut;
    listCharacter: Character3[];
    onChange: (update: Cut) => void;
    onSave: (index: number, item: Cut) => Promise<void>;
    onStopGenerate: (index: number, item: Cut) => Promise<void>;
    onDelete: (index: number, item: Cut) => Promise<void>;
    onGen: (index: number, item: Cut) => Promise<void>;
    fetchListFrame: () => Promise<void>;
    useCharacter: Character3[];
    stoppingIndices: number[];
    uploadedEffectsRef: React.MutableRefObject<string[]>;
    fontSettings: FontSettings;
    chapterId?: number;
    isCollapseOpen: boolean;
    allCharactersCombined: Character[];
    characterFlux: Character[];
    aiWebtoonStory?: AIWebtoonStory;
    configBorderDefault: IBorderConfig | null;
  } & Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "id">) => {
    const dispatch = useAppDispatch();
    const router = useRouter();
    const { idImage3, idStory3 } = router.query;

    // State management
    const [editingImage, setEditingImage] = useState<ImportedImage>();
    const [showKOModal, setShowKOModal] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
    const [exportType, setExportType] = useState<"jpg" | "png">("jpg");
    const [isExporting, setIsExporting] = useState(false);
    const [cancelWaitingId, setCancelWaitingId] = useState<number | undefined>();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isInpaintModalOpen, setIsInpaintModalOpen] = useState(false);
    const [isSketchModalOpen, setIsSketchModalOpen] = useState(false);
    const [sketchModalType, setSketchModalType] = useState<
      EAiFrameImageSizeType.CONTROLNET_CANNY | EAiFrameImageSizeType.CONTROLNET_DEPTH
    >(EAiFrameImageSizeType.CONTROLNET_CANNY);
    const [isDetailCharacterModalOpen, setIsDetailCharacterModalOpen] = useState(false);
    const [isDetailSketchModalOpen, setIsDetailSketchModalOpen] = useState(false);
    const [isAddCharacterModalOpen, setIsAddCharacterModalOpen] = useState(false);
    const [addedCharacters, setAddedCharacters] = useState<CharacterImages3[]>([]);
    const [isGenGPUModalOpen, setIsGenGPUModalOpen] = useState(false);
    const [pendingGenerateParams, setPendingGenerateParams] = useState<{
      index: number;
      item: Cut;
      gpuType?: string;
    } | null>(null);

    // Form state
    const [seedNumber, setSeedNumber] = useState<string | null>(item.seed || null);
    const [cfgScaleNumber, setCfgScaleNumber] = useState<string>(
      Number(item.cfgScale).toString() || "5.000"
    );
    const [stepsNumber, setStepsNumber] = useState<string>(item.steps.toString() || "28");
    const [numberOfImages, setNumberOfImages] = useState<string | number>(item.numberOfImages ?? 1);
    const [switchChecked, setSwitchChecked] = useState(item.isPreview);
    const [switchLoading, setSwitchLoading] = useState(false);
    const [imageSizeType, setImageSizeType] = useState<EAiFrameImageSize3Type>(
      item.imageSizeType as EAiFrameImageSize3Type
    );
    const [selectedModel, setSelectedModel] = useState<EAiBaseModelGenImageType>(
      item.baseModel as EAiBaseModelGenImageType
    );
    const [controlNetStrengthCanny, setControlNetStrengthCanny] = useState<string>(
      item.controlNetStrengthCanny?.toString() ?? "0.6"
    );
    const [controlNetStrengthDepth, setControlNetStrengthDepth] = useState<string>(
      item.controlNetStrengthDepth?.toString() ?? "0.6"
    );

    // Translation states
    const [translatedText, setTranslatedText] = useState("");
    const [isTranslating, setIsTranslating] = useState(false);
    const [isTooltipVisible, setIsTooltipVisible] = useState(false);
    const [translatedTextNegativePrompt, setTranslatedTextNegativePrompt] = useState("");
    const [isTranslatingNegativePrompt, setIsTranslatingNegativePrompt] = useState(false);
    const [isTooltipVisibleNegativePrompt, setIsTooltipVisibleNegativePrompt] = useState(false);
    const [translatedTextDanbooruPrompt, setTranslatedTextDanbooruPrompt] = useState("");
    const [isTranslatingDanbooruPrompt, setIsTranslatingDanbooruPrompt] = useState(false);
    const [isTooltipVisibleDanbooruPrompt, setIsTooltipVisibleDanbooruPrompt] = useState(false);
    const [translatedDescription, setTranslatedDescription] = useState("");
    const [isTranslatingDescription, setIsTranslatingDescription] = useState(false);
    const [isTooltipVisibleDescription, setIsTooltipVisibleDescription] = useState(false);
    const [translatedNegativeDescription, setTranslatedNegativeDescription] = useState("");
    const [isTranslatingNegativeDescription, setIsTranslatingNegativeDescription] = useState(false);
    const [isTooltipVisibleNegativeDescription, setIsTooltipVisibleNegativeDescription] =
      useState(false);

    // Image dimensions state
    const [tempImageHeight, setTempImageHeight] = useState<string>(
      item.imageHeight?.toString() ?? "720"
    );
    const [tempImageWidth, setTempImageWidth] = useState<string>(
      item.imageWidth?.toString() ?? "688"
    );

    // Character selection state
    const [selectedCharactersWithAvatar, setSelectedCharactersWithAvatar] = useState<Character3[]>(
      []
    );
    const [selectedAvatar, setSelectedAvatar] = useState<string>("");
    const [selectIdCharacter, setSelectIdCharacter] = useState<number>(0);
    const [selectType, setSelectType] = useState<string>("");

    // Refs
    const rfTooltip = useRef<HTMLDivElement>(null);
    const cutInfoRef = useRef<HTMLTextAreaElement | null>(null);
    const descriptionRef = useRef<HTMLTextAreaElement | null>(null);
    const generalPromptRef = useRef<HTMLTextAreaElement | null>(null);
    const danbooruPromptRef = useRef<HTMLTextAreaElement | null>(null);
    const negativeDescriptionRef = useRef<HTMLTextAreaElement | null>(null);
    const negativePromptRef = useRef<HTMLTextAreaElement | null>(null);

    // Derived values
    const isGenerated = item.statusGenerateImage === Status.Generated;
    const isGenerating = item.statusGenerateImage === Status.Generating;
    const isWaiting = item.statusGenerateImage === Status.Waiting;
    const isRegGenerating = item.statusGenerateImage === Status["Reg-generating"];
    const isSaving = item.statusGenerateImage === Status.Saving;
    const hasAction = useMemo(() => isRegGenerating || isSaving, [isRegGenerating, isSaving]);
    const isGeneralPromptEmpty = !item.generalPrompt?.trim();
    const isDescriptionEmpty = !item.description?.trim();
    const listControlNetCannyImage = item.controlNetCannyImages;
    const numbeControlNetCannyImage = item.controlNetCannyImages.length;
    const listControlNetDepthImage = item.controlNetDepthImages;
    const numberControlNetDepthImage = item.controlNetDepthImages.length;
    const classScene = `scene-${uuidv4()}`;

    const isDisableControlnetDepth = useMemo(() => {
      return imageSizeType === EAiFrameImageSize3Type.CONTROLNET_CANNY;
    }, [imageSizeType]);

    const isDisableControlNetCanny = useMemo(() => {
      return imageSizeType === EAiFrameImageSize3Type.CONTROLNET_DEPTH;
    }, [imageSizeType]);

    useEffect(() => {
      if (item.imageSizeType) {
        setImageSizeType(item.imageSizeType as ImageSizeType);
      }
    }, [item.imageSizeType]);

    useEffect(() => {
      if (item.imageHeight) {
        setTempImageHeight(item.imageHeight.toString() ?? "720");
      }
    }, [item.imageHeight]);

    useEffect(() => {
      if (item.imageWidth) {
        setTempImageWidth(item.imageWidth?.toString() ?? "688");
      }
    }, [item.imageWidth]);

    useMemo(() => {
      setSelectedModel(item.baseModel as EAiBaseModelGenImageType);
    }, [item.baseModel]);

    const setAutoResizeRef = (
      refContainer: React.MutableRefObject<
        HTMLTextAreaElement | null | (HTMLTextAreaElement | null)[]
      >,
      index?: number
    ) => {
      return (element: HTMLTextAreaElement | null) => {
        if (element) {
          element.style.height = "auto";
          element.style.height = `${element.scrollHeight}px`;
        }

        if (typeof index === "number") {
          if (Array.isArray(refContainer.current)) {
            refContainer.current[index] = element;
          }
        } else {
          refContainer.current = element;
        }
      };
    };

    const bubblesList = useMemo(() => {
      if (item.images.length === 0) return [];
      editingImage; // Fix: Reselect image -> re-compute bubblesList

      return (item.images[item.imageIndex]?.bubbles || [])?.map((coor, idx) => {
        const i: BubbleDetail = {
          characterUuid: coor.characterUuid || "",

          content: coor.content || "",
          x: coor.coordinate.bubble[0],
          y: coor.coordinate.bubble[1],
          tail: {
            tipX: coor.coordinate.head[0],
            tipY: coor.coordinate.head[1],
            midpointX: coor.coordinate.mid[0],
            midpointY: coor.coordinate.mid[1],
          },
          bubbleType: coor.bubbleType,
          fontFamily: coor.fontFamily,
          fontSize: coor.fontSize,
          index: idx,
          bubbleWidth: coor.bubbleWidth,
          bubbleHeight: coor.bubbleHeight,
          fontWeight: coor.fontWeight,
          fontStyle: coor.fontStyle,
          bubbleBackgroundColor: coor.bubbleBackgroundColor,
          bubbleBorderColor: coor.bubbleBorderColor,
          bubbleFontColor: coor.bubbleFontColor,
          contentJson: coor.contentJson || "",
        };
        return i;
      }) as BubbleDetail[];
    }, [item.imageIndex, item.images, editingImage]);

    const listItem = useMemo(() => {
      if (item.images.length === 0) return [];

      const effects = item.images[item.imageIndex]?.effects || [];
      const texts = item.images[item.imageIndex]?.texts || [];

      const group = [...effects, ...texts].map((item, idx) =>
        item.zIndex === undefined ? { ...item, zIndex: idx } : item
      );

      return group.sort((a, b) => a.zIndex - b.zIndex);
    }, [item.imageIndex, item.images]);

    const showErrorToast = useCallback(
      (error: any) => {
        if (axios.isAxiosError(error)) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: error?.response?.data?.message,
              type: "danger",
            })
          );
        } else {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: "Save failed",
              type: "danger",
            })
          );
        }
      },
      [dispatch]
    );

    const updateCoordinates = useCallback(
      async (
        images: ImportedImage[],
        setLoading: (value: React.SetStateAction<boolean>) => void,
        avatarUrl: string,
        borderConfig: IBorderConfig,
        frameHeightImageContainer: number
      ) => {
        if (!item.id || !idImage3) return;
        try {
          const imagesWithEmptyArrays = images.map((image) => ({
            ...image,
          }));
          const res = await AIChapterService3.editImageCut(item.id, {
            bubbles: imagesWithEmptyArrays[item.imageIndex]?.bubbles,
            effects: imagesWithEmptyArrays[item.imageIndex]?.effects,
            texts: imagesWithEmptyArrays[item.imageIndex]?.texts,
            editConfig:
              (imagesWithEmptyArrays[item.imageIndex]?.editConfig as IImageState) ||
              ({} as IImageState),
            finishedImage: imagesWithEmptyArrays[item.imageIndex]?.finishedImage,
            editImage: imagesWithEmptyArrays[item.imageIndex]?.editImage,
            borderConfig,
            frameHeightImageContainer,
          });
          if (res) {
            await fetchListFrame();
            setEditingImage(undefined);
          }
        } catch (error) {
          showErrorToast(error);
          throw error;
        } finally {
          setLoading(false);
        }
      },
      [item.id, item.imageIndex, idImage3, fetchListFrame, showErrorToast]
    );

    const handleCharacterChange = useCallback(
      (values: (string | number)[], e: React.MouseEvent) => {
        // Lọc characters dựa trên model được chọn
        const selectedTypeCharacters = listCharacter
          .filter((listItem) => values.includes(listItem.uuid))
          .filter((listItem) =>
            selectedModel === EAiBaseModelGenImageType.SDXL_4_OPT
              ? listItem.type === "sdxl"
              : listItem.type === "flux"
          );

        setSelectedCharactersWithAvatar(selectedTypeCharacters);

        onChange({
          ...item,
          characters: selectedTypeCharacters.map((char) => char.uuid),
          isDaft: true,
        });
      },
      [item, onChange, listCharacter, selectedModel]
    );

    const handleOpenModalCancelWaiting = useCallback((orderWaitingId: number) => {
      setCancelWaitingId(orderWaitingId);
    }, []);

    const onCloseCancelWaiting = useCallback(() => {
      setCancelWaitingId(undefined);
    }, []);

    const handleOnConfirm = useCallback(() => {
      if (!cancelWaitingId) return;
      AIChapterService3.deleteOrderGenerateImage(cancelWaitingId)
        .then(() => {
          setCancelWaitingId(undefined);
        })
        .catch(() => {
          setCancelWaitingId(undefined);
          fetchListFrame();
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: "Wait request cannot be cancelled.",
              type: "danger",
            })
          );
        });
    }, [cancelWaitingId, dispatch, fetchListFrame]);

    useEffect(() => {
      // Filter characters from listCharacter based on item.characters and current model
      const selectedChars = listCharacter
        .filter((char) => item.characters.includes(char.uuid))
        .filter((char) =>
          selectedModel === EAiBaseModelGenImageType.SDXL_4_OPT
            ? char.type === "sdxl"
            : char.type === "flux"
        );

      setSelectedCharactersWithAvatar(selectedChars);
    }, [item.characters, listCharacter, selectedModel]);

    const handleExportClick = (type: "jpg" | "png") => {
      dispatch(preview3Actions.setCut(item));
      setExportType(type);
      setShowExportModal(true);
    };

    const imageScene = useMemo(() => {
      return item.images[item.imageIndex] || {};
    }, [item]);

    const exportToImage = async (selectedOption: "image_dialogue" | "edited" | "image") => {
      let imageUrl = "";
      switch (selectedOption) {
        case "image_dialogue":
          imageUrl = imageScene.finishedImage;
          break;
        case "edited":
          imageUrl = imageScene.editImage || imageScene.image;
          break;
        case "image":
          imageUrl = imageScene.image;
          break;
        default:
          break;
      }

      if (!imageUrl) return;

      setIsExporting(true);
      try {
        await downloadImageFromUrl(
          imageUrl,
          exportType,
          `Cut ${index + 1}.${exportType}`,
          selectedOption === "edited" && imageScene?.editConfig?.top
            ? imageScene.editConfig
            : undefined
        );
      } catch (error) {
        console.error("Error exporting image:", error);
      } finally {
        setIsExporting(false);
        setShowExportModal(false);
      }
    };

    useEffect(() => {
      setNumberOfImages(item.numberOfImages ?? 1);
    }, [item.numberOfImages]);

    useEffect(() => {
      setSeedNumber(item.seed ?? null);
    }, [item.seed]);

    useEffect(() => {
      setCfgScaleNumber(item.cfgScale.toString() ?? "5.000");
    }, [item.cfgScale]);

    useEffect(() => {
      setStepsNumber(item.steps.toString() ?? "28");
    }, [item.steps]);

    const roundToNearestEightAndValidate = (num: number, max: number, min: number): number => {
      if (num <= 0) return 8; // If 0 or negative, return minimum valid value
      const rounded = Math.round(num / 8) * 8;
      return Math.min(max, Math.max(min, rounded));
    };

    const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;

      if (value === "") {
        setTempImageHeight("");
        onChange({
          ...item,
          isDaft: true,
        });
        return;
      }

      if (!/^\d+$/.test(value)) {
        return;
      }

      setTempImageHeight(value);
      onChange({
        ...item,
        isDaft: true,
      });
    };

    const handleHeightBlur = () => {
      if (tempImageHeight === "") {
        return;
      }

      const numValue = parseInt(tempImageHeight, 10);
      const roundedValue = roundToNearestEightAndValidate(numValue, Infinity, 200);
      setTempImageHeight(roundedValue < 200 ? "200" : roundedValue.toString());
      onChange({
        ...item,
        isDaft: true,
      });
    };

    const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;

      if (value === "") {
        setTempImageWidth("");
        onChange({
          ...item,
          isDaft: true,
        });
        return;
      }

      if (!/^\d+$/.test(value)) {
        return;
      }

      setTempImageWidth(value);
      onChange({
        ...item,
        isDaft: true,
      });
    };

    const handleWidthBlur = () => {
      if (tempImageWidth === "") {
        return;
      }

      const numValue = parseInt(tempImageWidth, 10);
      const roundedValue = roundToNearestEightAndValidate(numValue, 688, 200);
      setTempImageWidth(roundedValue < 200 ? "200" : roundedValue.toString());
      onChange({
        ...item,
        isDaft: true,
      });
    };

    const handleSizeTypeChange = useCallback(
      (value: ImageSizeType) => {
        setImageSizeType(value);

        if (
          value === EAiFrameImageSize3Type.DEFAULT ||
          value === EAiFrameImageSize3Type.CONTROLNET_CANNY ||
          value === EAiFrameImageSize3Type.CONTROLNET_DEPTH
        ) {
          setTempImageHeight("720");
          setTempImageWidth("688");
        }

        onChange({
          ...item,
          imageSizeType: value,
          isDaft: true,
        });
      },
      [item, onChange]
    );

    const translatePrompt = useCallback(
      async ({
        text,
        setLoading,
        setTranslated,
        isVisible,
      }: {
        text: string | undefined;
        setLoading: (loading: boolean) => void;
        setTranslated: (translated: string) => void;
        isVisible: boolean;
      }) => {
        if (!text) return;

        setLoading(true);
        try {
          const response = await StoryService.translateStory("English", "Korean", text);
          if (isVisible) {
            setTranslated(response.data.data.content);
          }
        } catch (error) {
          console.error("Translation error:", error);
        } finally {
          setLoading(false);
        }
      },
      []
    );

    // Sử dụng trong useEffect
    useEffect(() => {
      if (isTooltipVisible) {
        translatePrompt({
          text: item.generalPrompt ? item.generalPrompt : "",
          setLoading: setIsTranslating,
          setTranslated: setTranslatedText,
          isVisible: isTooltipVisible,
        });
      }
    }, [item.generalPrompt, isTooltipVisible, translatePrompt]);

    useEffect(() => {
      if (isTooltipVisibleNegativePrompt) {
        translatePrompt({
          text: item.negativePrompt,
          setLoading: setIsTranslatingNegativePrompt,
          setTranslated: setTranslatedTextNegativePrompt,
          isVisible: isTooltipVisibleNegativePrompt,
        });
      }
    }, [item.negativePrompt, isTooltipVisibleNegativePrompt, translatePrompt]);

    useEffect(() => {
      if (isTooltipVisibleDanbooruPrompt) {
        translatePrompt({
          text: item.danbooruPrompt,
          setLoading: setIsTranslatingDanbooruPrompt,
          setTranslated: setTranslatedTextDanbooruPrompt,
          isVisible: isTooltipVisibleDanbooruPrompt,
        });
      }
    }, [isTooltipVisibleDanbooruPrompt, item.danbooruPrompt, translatePrompt]);

    useEffect(() => {
      if (isTooltipVisibleDescription) {
        translatePrompt({
          text: item.description,
          setLoading: setIsTranslatingDescription,
          setTranslated: setTranslatedDescription,
          isVisible: isTooltipVisibleDescription,
        });
      }
    }, [isTooltipVisibleDescription, item.description, translatePrompt]);

    useEffect(() => {
      if (isTooltipVisibleNegativeDescription) {
        translatePrompt({
          text: item.negativeDescription,
          setLoading: setIsTranslatingNegativeDescription,
          setTranslated: setTranslatedNegativeDescription,
          isVisible: isTooltipVisibleNegativeDescription,
        });
      }
    }, [isTooltipVisibleNegativeDescription, item.negativeDescription, translatePrompt]);

    const handleOnChangePreviewStatus = () => {
      if (!chapterId || !item.id) return;
      setSwitchLoading(true);
      AIChapterService3.updatePreviewCut3(item.id)
        .then((res) => setSwitchChecked((prev) => !prev))
        .finally(() => {
          setSwitchLoading(false);
        });
    };

    useEffect(() => {
      setSwitchChecked(item.isPreview);
    }, [item.isPreview]);

    useEffect(() => {
      const isDreamBooth = selectedModel === EAiBaseModelGenImageType.DREAM_BOOTH;
      const filteredCharacters = isDreamBooth
        ? []
        : listCharacter
            .filter((char) => item.characters.includes(char.uuid))
            .filter((char) =>
              selectedModel === EAiBaseModelGenImageType.SDXL_4_OPT
                ? char.type === "sdxl"
                : char.type === "flux"
            );

      setSelectedCharactersWithAvatar(filteredCharacters);
      onChange({
        ...item,
        characters: filteredCharacters.map((char) => char.uuid),
        baseModel: selectedModel,
        // isDaft: true,
      });
    }, [selectedModel]);

    useOutsideClick({
      ref: rfTooltip,
      handler: () => {
        setIsTooltipVisible(false);
        setIsTooltipVisibleNegativePrompt(false);
        setIsTooltipVisibleDanbooruPrompt(false);
        setIsTooltipVisibleDescription(false);
        setIsTooltipVisibleNegativeDescription(false);
      },
    });

    const handleSave = async () => {
      const heightToUse =
        imageSizeType === EAiFrameImageSize3Type.DEFAULT
          ? 720
          : roundToNearestEightAndValidate(parseInt(tempImageHeight, 10), Infinity, 200);
      const widthToUse =
        imageSizeType === EAiFrameImageSize3Type.DEFAULT
          ? 688
          : roundToNearestEightAndValidate(parseInt(tempImageWidth, 10), 688, 8);
      const updatedItem: Cut = {
        ...item,
        imageHeight: heightToUse,
        imageWidth: widthToUse,
        baseModel: selectedModel, // Ensure selectedModel is of type EAiBaseModelType
        controlNetStrengthCanny: parseFloat(controlNetStrengthCanny),
        controlNetStrengthDepth: parseFloat(controlNetStrengthDepth),
        isDaft: false, // Ensure isDaft is set to false
      };

      await onSave(index, updatedItem);
      onChange(updatedItem);
    };
    const handleUnselectSketchImage = async (imageSizeType: EAiFrameImageSize3Type) => {
      if (!item.id) return;
      try {
        const res = await AIChapterService3.unselectSketchImage(item.id, {
          imageSizeType: imageSizeType,
        });
        setImageSizeType(EAiFrameImageSize3Type.DEFAULT);
        onChange({
          ...item,
          imageSizeType: EAiFrameImageSize3Type.DEFAULT,
          isDaft: true,
        });
        if (res) {
          fetchListFrame();
          // Reset image size type and dimensions to default
          setTempImageHeight("720");
          setTempImageWidth("688");
        }
      } catch (error) {
        console.error("Error unselecting sketch image:", error);
        showErrorToast(error);
      }
    };

    // Function to handle changes in the sketch input
    const handleSketchInputChange = (e: React.ChangeEvent<HTMLInputElement>, seter: any) => {
      let value = e.target.value;

      // Allow only numbers and a single decimal point
      if (!/^\d*\.?\d*$/.test(value)) {
        return;
      }

      // Limit to three decimal places
      const parts = value.split(".");
      if (parts[1]?.length > 3) {
        value = `${parts[0]}.${parts[1].slice(0, 3)}`;
      }
      onChange({
        ...item,
        isDaft: true,
      });
      seter(value);
    };

    // Add an onBlur handler to reset the value to 1 if it's greater than 1
    const handleSketchInputBlur = (geter: any, seter: any) => {
      const numValue = parseFloat(geter);
      onChange({
        ...item,
        isDaft: true,
      });
      if (!isNaN(numValue) && numValue > 1) {
        seter("1");
      }
    };

    const handleAddCharacter = async (
      characterName: string,
      gender: string,
      selectedCharacter: Character
    ) => {
      if (!idStory3) return;

      // Check if character is already selected
      const isAlreadySelected = selectedCharactersWithAvatar.some(
        (char) => Number(char.characterId) === selectedCharacter.id
      );

      if (isAlreadySelected) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Character is already chosen.",
            type: "danger",
          })
        );
        return;
      }

      try {
        // Call the chooseCharacter3 API with the required arguments
        const response = await AiImage3Service.chooseCharacter3(Number(idStory3), {
          data: [
            {
              characterId: String(selectedCharacter.id),
              character: characterName,
              gender: gender,
              type: "flux",
              uuid: "",
            },
          ],
        });

        if (response) {
          setAddedCharacters([
            {
              characterId: String(selectedCharacter.id),
              character: characterName,
              img: selectedCharacter.avatar,
              gender: gender,
              type: "flux",
            },
          ]);
          setIsAddCharacterModalOpen(false);

          dispatch(
            toastMessageActions.addToastMessage({
              title: "Success",
              description: "Added character successfully!",
              type: "success",
            })
          );
        }
      } catch (error) {
        console.error("Error adding character:", error);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Failed to add character",
            type: "danger",
          })
        );
      }
    };

    const handleChangeInput = useCallback(
      (event: React.ChangeEvent<HTMLInputElement>, key: string) => {
        const { value } = event.target;
        const valueConvert = deFormatCommaNumber(value);
        if (
          value === "" ||
          valueConvert.endsWith(".") ||
          valueConvert.startsWith(".") ||
          valueConvert.endsWith(",") ||
          valueConvert.startsWith(",")
        ) {
          if (
            key === "cfgScale" &&
            valueConvert.split(".").length - 1 < 2 &&
            !valueConvert.startsWith(".") &&
            !valueConvert.startsWith(",")
          ) {
            setCfgScaleNumber(value);
            onChange({
              ...item,
              cfgScale: valueConvert,
              isDaft: true,
            });
          } else if (key === "steps" && !valueConvert.endsWith(".")) {
            setStepsNumber(valueConvert);
            onChange({
              ...item,
              steps: valueConvert,
              isDaft: true,
            });
          }
          return;
        }

        if (valueConvert === "0") {
          return;
        }

        if (valueConvert.includes(".")) {
          const [, decimal] = valueConvert.split(".");
          if (decimal.length > 3) {
            return;
          }
        }

        if (/^0\d+/.test(valueConvert)) {
          return;
        }

        switch (key) {
          case "cfgScale": {
            let num = Number(valueConvert);
            const testNumber = /^\d+(\.\d*[0-9])?$/.test(value);
            num = Math.max(1, Math.min(100, parseFloat(num.toFixed(3))));
            if (testNumber && num < 100) {
              setCfgScaleNumber(valueConvert);
              return;
            }
            if (isNaN(num)) return;

            setCfgScaleNumber(String(num));
            onChange({
              ...item,
              cfgScale: String(num),
              isDaft: true,
            });
            break;
          }

          case "steps": {
            let num = Number(valueConvert);
            if (isNaN(num)) return;
            num = Math.max(1, Math.min(100, Math.floor(num)));
            setStepsNumber(String(num));
            onChange({
              ...item,
              steps: num,
              isDaft: true,
            });
            break;
          }
        }
      },
      [item, onChange]
    );
    const handleBlurInput = useCallback(
      (event: React.ChangeEvent<HTMLInputElement>, key: string) => {
        const { value } = event.target;
        const valueConvert = deFormatCommaNumber(value);

        switch (key) {
          case "cfgScale": {
            let num = Number(valueConvert);
            if (isNaN(num)) return;
            num = Math.max(1, Math.min(100, parseFloat(num.toFixed(3))));

            setCfgScaleNumber(String(num));
            onChange({
              ...item,
              cfgScale: String(num),
              isDaft: true,
            });
            break;
          }

          case "steps": {
            let num = Number(valueConvert);
            if (isNaN(num)) return;
            num = Math.max(1, Math.min(100, Math.floor(num)));
            setStepsNumber(String(num));
            onChange({
              ...item,
              steps: num,
              isDaft: true,
            });
            break;
          }
        }
      },
      [item, onChange]
    );

    const handleConvertToAnimaginePrompt = useCallback(
      async (typePrompt: EAiGenPromptByDescriptionType) => {
        try {
          let text = "";
          onChange({
            ...item,
            ...(typePrompt === EAiGenPromptByDescriptionType.GENERAL_PROMPT && {
              isGeneratingPrompt: true,
            }),
            ...(typePrompt === EAiGenPromptByDescriptionType.NEGATIVE_PROMPT && {
              isGeneratingNegativePrompt: true,
            }),
            ...(typePrompt === EAiGenPromptByDescriptionType.DANBOORU_PROMPT && {
              isGeneratingDanbooruPrompt: true,
            }),
          });

          switch (typePrompt) {
            case EAiGenPromptByDescriptionType.GENERAL_PROMPT:
              text = item.description;
              break;
            case EAiGenPromptByDescriptionType.DANBOORU_PROMPT:
              text = item.description;
              setSelectedModel(EAiBaseModelGenImageType.SDXL_4_OPT);
              break;
            case EAiGenPromptByDescriptionType.NEGATIVE_PROMPT:
              text = item.negativeDescription;
              break;
          }

          await AIChapterService3.handleConvertToAnimaginePrompt(item.id, {
            description: text,
            typePrompt: typePrompt,
          });
        } catch (error) {
          console.log(error);

          onChange({
            ...item,
            ...(typePrompt === EAiGenPromptByDescriptionType.GENERAL_PROMPT && {
              isGeneratingPrompt: false,
            }),
            ...(typePrompt === EAiGenPromptByDescriptionType.NEGATIVE_PROMPT && {
              isGeneratingNegativePrompt: false,
            }),
            ...(typePrompt === EAiGenPromptByDescriptionType.DANBOORU_PROMPT && {
              isGeneratingDanbooruPrompt: false,
            }),
          });
          showErrorToast(error);
        }
      },
      [item, onChange, showErrorToast]
    );

    useDanbooruPromptByCut(Number(item.id), (data) => {
      const prompt = data.prompt ?? "";
      const newItem = { ...item };
      switch (data.typePrompt) {
        case EAiGenPromptByDescriptionType.GENERAL_PROMPT:
          newItem.generalPrompt = prompt ?? "";
          break;
        case EAiGenPromptByDescriptionType.NEGATIVE_PROMPT:
          newItem.negativePrompt = prompt ?? "";
          break;
        case EAiGenPromptByDescriptionType.DANBOORU_PROMPT:
          newItem.danbooruPrompt = prompt ?? "";
          break;
      }

      onChange(newItem);
    });

    const isDisableSave = useMemo(() => {
      const fluxModels = [
        EAiBaseModelGenImageType.FLUX_NORMAL,
        EAiBaseModelGenImageType.FLUX_ADULT,
      ];
      const isFluxModel = fluxModels.includes(selectedModel);
      const isAnimagineModel = selectedModel === EAiBaseModelGenImageType.SDXL_4_OPT;
      const isDreamBoothModel = selectedModel === EAiBaseModelGenImageType.DREAM_BOOTH;

      const isImageWidthLessThan200 = Number(tempImageWidth) < 200;
      const isImageHeightLessThan200 = Number(tempImageHeight) < 200;

      return (
        (isFluxModel && !item.generalPrompt?.trim()) ||
        !item.description?.trim() ||
        ((isAnimagineModel || isDreamBoothModel) && !item.danbooruPrompt?.trim()) ||
        !String(item.numberOfImages).trim() ||
        !String(item.steps).trim() ||
        !String(item.cfgScale).trim() ||
        isGenerating ||
        isImageWidthLessThan200 ||
        isImageHeightLessThan200
      );
    }, [selectedModel, tempImageWidth, tempImageHeight, item, isGenerating]);

    useEffect(() => {
      if (
        item.controlNetCannyImages &&
        item.controlNetCannyIndex !== null &&
        item.controlNetCannyImages.length > 0
      ) {
        setImageSizeType(EAiFrameImageSize3Type.CONTROLNET_CANNY);
        onChange({
          ...item,
          imageSizeType: EAiFrameImageSize3Type.CONTROLNET_CANNY,
        });
      }
      if (
        item.controlNetDepthImages &&
        item.controlNetDepthIndex !== null &&
        item.controlNetDepthImages.length > 0
      ) {
        setImageSizeType(EAiFrameImageSize3Type.CONTROLNET_DEPTH);
        setSelectedModel(EAiBaseModelGenImageType.SDXL_4_OPT);
        onChange({
          ...item,
          imageSizeType: EAiFrameImageSize3Type.CONTROLNET_DEPTH,
        });
      }
    }, [
      item.controlNetCannyImages,
      item.controlNetCannyIndex,
      item.controlNetDepthImages,
      item.controlNetDepthIndex,
    ]);

    const isDisableGenerate = useMemo(() => {
      return (
        isGenerating ||
        isRegGenerating ||
        isWaiting ||
        isDescriptionEmpty ||
        isEmpty(item.description || "") ||
        item.isDaft ||
        (selectedModel === EAiBaseModelGenImageType.FLUX_NORMAL &&
          isEmpty(item.generalPrompt || "")) ||
        (selectedModel === EAiBaseModelGenImageType.FLUX_ADULT &&
          isEmpty(item.generalPrompt || "")) ||
        (selectedModel === EAiBaseModelGenImageType.SDXL_4_OPT &&
          isEmpty(item.danbooruPrompt || "")) ||
        (item.controlNetCannyImages &&
          item.controlNetCannyIndex !== null &&
          item.controlNetCannyImages.length > 0 &&
          isEmpty(item.controlNetStrengthCanny)) ||
        (item.controlNetDepthImages &&
          item.controlNetDepthIndex !== null &&
          item.controlNetDepthImages.length > 0 &&
          isEmpty(item.controlNetStrengthDepth))
      );
    }, [
      isDescriptionEmpty,
      isGenerating,
      isRegGenerating,
      isWaiting,
      item.controlNetCannyImages,
      item.controlNetCannyIndex,
      item.controlNetDepthImages,
      item.controlNetDepthIndex,
      item.controlNetStrengthCanny,
      item.controlNetStrengthDepth,
      item.danbooruPrompt,
      item.description,
      item.generalPrompt,
      item.isDaft,
      selectedModel,
    ]);

    const dataInit = useMemo(() => {
      return item?.images[item?.imageIndex];
    }, [item]);

    return (
      <>
        <div className="flex items-center mb-[12px] gap-4">
          <p className="text-[20px] font-bold">Cut {index + 1}</p>
          <SwitchButton
            disabled={!chapterId || !item.id}
            checked={switchChecked}
            onClick={handleOnChangePreviewStatus}
            className="w-[50px] h-[28px]"
          />
        </div>
        <div
          className="grid gap-3 w-full mb-[20px]"
          style={{ gridTemplateColumns: `${SceneConstant.originalWidth}px 1fr` }}
          // {...props}
          // ref={ref}
        >
          <>
            {editingImage ? (
              <ModalEditBubble
                idImage={Number(idImage3)}
                key={editingImage?.image}
                dataInit={dataInit}
                isOpen={!!editingImage}
                bubbles={bubblesList}
                useCharacter={useCharacter}
                item={item}
                image={editingImage?.image}
                listItem={listItem}
                onClose={() => setEditingImage(undefined)}
                updateCoordinates={updateCoordinates}
                uploadedEffectsRef={uploadedEffectsRef}
                fontSettings={fontSettings}
                aiWebtoonStory={aiWebtoonStory}
                configBorderDefault={configBorderDefault}
              />
            ) : null}
            <div className="flex  relative group">
              <div className="flex flex-col items-center gap-2">
                {item.images && item.images.length > 0 && isGenerated && (
                  <>
                    <div className="relative">
                      <div
                        className="absolute top-3 right-3 z-[21]"
                        onClick={() => {
                          setEditingImage(item.images[item.imageIndex]);
                        }}
                      >
                        <EditBubble />
                      </div>

                      <Scene3
                        classScene={`${classScene} border-none`}
                        isOpen={true}
                        bubbles={bubblesList}
                        listItem={listItem}
                        item={item}
                        index={id}
                      />
                    </div>

                    <div className="flex items-center gap-2 group-action-cut">
                      <Button
                        className="btn btn-md btn-secondary w-[100px]"
                        onClick={() => {
                          setIsModalOpen(true);
                        }}
                      >
                        Select Image
                      </Button>
                      <Button
                        onClick={() => handleExportClick("jpg")}
                        className="btn btn-md btn-primary"
                        disabled={isExporting}
                      >
                        {"JPG Download"}
                      </Button>
                      <Button
                        onClick={() => handleExportClick("png")}
                        className="btn btn-md btn-primary"
                        disabled={isExporting}
                      >
                        {"PNG Download"}
                      </Button>
                      <Button
                        onClick={() => {
                          setIsInpaintModalOpen(true);
                        }}
                        className="btn btn-md btn-primary w-[100px]"
                      >
                        Inpaint
                      </Button>
                    </div>
                  </>
                )}
              </div>
              <div className="flex flex-col items-center gap-2">
                <div
                  className={
                    isGenerated
                      ? "hidden"
                      : "w-[688px] h-[720px] bg-gray-200 flex flex-col items-center justify-center"
                  }
                >
                  {isGenerating ? (
                    <>
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                      <p className="mt-2">Generating</p>
                    </>
                  ) : (
                    <p className="mt-2">Not Generated</p>
                  )}
                </div>
                {item.images && item.images.length > 0 && (isGenerating || isWaiting) && (
                  <div className="flex items-center gap-2">
                    <Button
                      className="btn btn-md btn-secondary w-[100px]"
                      onClick={() => {
                        setIsModalOpen(true);
                      }}
                    >
                      Select Image
                    </Button>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-1 w-full">
              {item.warning && <p className="font-bold text-[#FF0000]">{item.warning}</p>}
              <div className="">
                <div>
                  <div className="text-[#171717] font-bold text-md mb-2">Cut info</div>
                  <textarea
                    ref={setAutoResizeRef(cutInfoRef)}
                    value={item.info}
                    placeholder="Write cut info"
                    className="w-full border p-2 rounded mb-2 border-[#171717]/20 outline-none overflow-hidden"
                    onChange={(e) => {
                      onChange({
                        ...item,
                        info: e.target.value,
                        isDaft: true,
                      });
                    }}
                  />
                </div>

                <div className="flex items-center gap-2 mb-[10px] relative">
                  <div className="text-[#171717] font-bold text-md ">General Description</div>
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg btn-md"
                    onClick={() => {
                      setIsTooltipVisibleDescription(true);
                    }}
                    disabled={isEmpty(item.description || "")}
                  >
                    KO
                  </Button>
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg btn-md"
                    onClick={() =>
                      handleConvertToAnimaginePrompt(EAiGenPromptByDescriptionType.GENERAL_PROMPT)
                    }
                    disabled={isEmpty(item.description || "") || item.isGeneratingPrompt}
                  >
                    Convert to Flux prompt
                  </Button>
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg btn-md"
                    onClick={() =>
                      handleConvertToAnimaginePrompt(EAiGenPromptByDescriptionType.DANBOORU_PROMPT)
                    }
                    disabled={isEmpty(item.description || "") || item.isGeneratingDanbooruPrompt}
                  >
                    Convert to Animagine prompt
                  </Button>
                  {isTooltipVisibleDescription && (
                    <div
                      ref={rfTooltip}
                      className="w-full p-2 min-h-[100px] z-10 absolute top-[40px] text-white bg-gray-600 shadow-lg rounded-md border border-gray-300 box-shadow-lg left-0"
                    >
                      <Button
                        className="absolute top-1 right-1"
                        onClick={() => setIsTooltipVisibleDescription(false)}
                      >
                        <CloseIcon className="w-4 h-4 !fill-white " />
                      </Button>
                      {isTranslatingDescription ? (
                        <div className="absolute inset-0 flex justify-center items-center h-[100px]">
                          <div className="h-icon-sm grow-0 shrink-0 flex justify-center items-center">
                            <LoadingIcon className="fill-icon-disabled animate-spin" />
                          </div>
                        </div>
                      ) : (
                        <div className="whitespace-pre-wrap">{translatedDescription}</div>
                      )}
                    </div>
                  )}
                </div>

                <textarea
                  ref={setAutoResizeRef(descriptionRef)}
                  value={item.description}
                  placeholder="Write what to generate"
                  className="w-full border p-2 rounded mb-2 border-[#171717]/20 outline-none overflow-hidden"
                  onChange={(e) => {
                    onChange({
                      ...item,
                      description: e.target.value,
                      isDaft: true,
                    });
                  }}
                />
                <div className="flex items-center gap-2 mb-[10px] relative">
                  <div className="text-[#171717] font-bold text-md">Flux prompt</div>
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg btn-md"
                    onClick={() => {
                      setIsTooltipVisible(true);
                    }}
                    disabled={isEmpty(item.generalPrompt || "")}
                  >
                    KO
                  </Button>
                  {isTooltipVisible && (
                    <div
                      ref={rfTooltip}
                      className="w-full p-2 min-h-[100px] z-10 absolute top-[40px] text-white bg-gray-600 shadow-lg rounded-md border border-gray-300 box-shadow-lg left-0"
                    >
                      <Button
                        className="absolute top-1 right-1"
                        onClick={() => setIsTooltipVisible(false)}
                      >
                        <CloseIcon className="w-4 h-4 !fill-white " />
                      </Button>
                      {isTranslating ? (
                        <div className="absolute inset-0 flex justify-center items-center h-[100px]">
                          <div className="h-icon-sm grow-0 shrink-0 flex justify-center items-center">
                            <LoadingIcon className="fill-icon-disabled animate-spin" />
                          </div>
                        </div>
                      ) : (
                        <div className="whitespace-pre-wrap">{translatedText}</div>
                      )}
                    </div>
                  )}
                </div>

                <textarea
                  ref={setAutoResizeRef(generalPromptRef)}
                  value={item.generalPrompt || ""}
                  placeholder="Write general prompt"
                  className="w-full border p-2 rounded mb-2 border-[#171717]/20 outline-none overflow-hidden"
                  onChange={(e) => {
                    onChange({
                      ...item,
                      generalPrompt: e.target.value,
                      isDaft: true,
                    });
                  }}
                />

                <div className="flex items-center gap-2 mb-[10px] relative">
                  <div className="text-[#171717] font-bold text-md">
                    Animagine XL 4.0 opt prompt
                  </div>
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg btn-md"
                    onClick={() => {
                      setIsTooltipVisibleDanbooruPrompt(true);
                    }}
                    disabled={isEmpty(item.danbooruPrompt || "")}
                  >
                    KO
                  </Button>
                  {isTooltipVisibleDanbooruPrompt && (
                    <div
                      ref={rfTooltip}
                      className="w-full p-2 min-h-[100px] z-10 absolute top-[40px] text-white bg-gray-600 shadow-lg rounded-md border border-gray-300 box-shadow-lg left-0"
                    >
                      <Button
                        className="absolute top-1 right-1"
                        onClick={() => setIsTooltipVisibleDanbooruPrompt(false)}
                      >
                        <CloseIcon className="w-4 h-4 !fill-white " />
                      </Button>
                      {isTranslatingDanbooruPrompt ? (
                        <div className="absolute inset-0 flex justify-center items-center h-[100px]">
                          <div className="h-icon-sm grow-0 shrink-0 flex justify-center items-center">
                            <LoadingIcon className="fill-icon-disabled animate-spin" />
                          </div>
                        </div>
                      ) : (
                        <div className="whitespace-pre-wrap">{translatedTextDanbooruPrompt}</div>
                      )}
                    </div>
                  )}
                </div>

                <textarea
                  ref={setAutoResizeRef(danbooruPromptRef)}
                  value={item.danbooruPrompt}
                  placeholder="Write animagine XL 4.0 opt prompt"
                  className="w-full border p-2 rounded mb-2 border-[#171717]/20 outline-none overflow-hidden"
                  onChange={(e) => {
                    onChange({
                      ...item,
                      danbooruPrompt: e.target.value,
                      isDaft: true,
                    });
                  }}
                />

                <div className="flex items-center gap-2 mb-[10px] relative">
                  <div className="text-[#171717] font-bold text-md">Negative Description</div>
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg btn-md"
                    onClick={() => {
                      setIsTooltipVisibleNegativeDescription(true);
                    }}
                    disabled={isEmpty(item.negativeDescription || "")}
                  >
                    KO
                  </Button>
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg btn-md"
                    onClick={() =>
                      handleConvertToAnimaginePrompt(EAiGenPromptByDescriptionType.NEGATIVE_PROMPT)
                    }
                    disabled={
                      isEmpty(item.negativeDescription || "") || item.isGeneratingNegativePrompt
                    }
                  >
                    Convert to Negative prompt
                  </Button>
                  {isTooltipVisibleNegativeDescription && (
                    <div
                      ref={rfTooltip}
                      className="w-full p-2 min-h-[100px] z-10 absolute top-[40px] text-white bg-gray-600 shadow-lg rounded-md border border-gray-300 box-shadow-lg left-0"
                    >
                      <Button
                        className="absolute top-1 right-1"
                        onClick={() => setIsTooltipVisibleNegativeDescription(false)}
                      >
                        <CloseIcon className="w-4 h-4 !fill-white " />
                      </Button>
                      {isTranslatingNegativeDescription ? (
                        <div className="absolute inset-0 flex justify-center items-center h-[100px]">
                          <div className="h-icon-sm grow-0 shrink-0 flex justify-center items-center">
                            <LoadingIcon className="fill-icon-disabled animate-spin" />
                          </div>
                        </div>
                      ) : (
                        <div className="whitespace-pre-wrap">{translatedNegativeDescription}</div>
                      )}
                    </div>
                  )}
                </div>

                <textarea
                  ref={setAutoResizeRef(negativeDescriptionRef)}
                  value={item.negativeDescription}
                  placeholder="Write negative description"
                  className="w-full border p-2 rounded mb-2 border-[#171717]/20 outline-none overflow-hidden"
                  onChange={(e) => {
                    onChange({
                      ...item,
                      negativeDescription: e.target.value,
                      isDaft: true,
                    });
                  }}
                />

                <div className="flex items-center gap-2 mb-[10px] relative">
                  <div className="text-[#171717] font-bold text-md">Negative prompt</div>
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg btn-md"
                    onClick={() => {
                      setIsTooltipVisibleNegativePrompt(true);
                    }}
                    disabled={isEmpty(item.negativePrompt || "")}
                  >
                    KO
                  </Button>
                  {isTooltipVisibleNegativePrompt && (
                    <div
                      ref={rfTooltip}
                      className="w-full p-2 min-h-[100px] z-10 absolute top-[40px] text-white bg-gray-600 shadow-lg rounded-md border border-gray-300 box-shadow-lg left-0"
                    >
                      <Button
                        className="absolute top-1 right-1"
                        onClick={() => setIsTooltipVisibleNegativePrompt(false)}
                      >
                        <CloseIcon className="w-4 h-4 !fill-white " />
                      </Button>
                      {isTranslatingNegativePrompt ? (
                        <div className="absolute inset-0 flex justify-center items-center h-[100px]">
                          <div className="h-icon-sm grow-0 shrink-0 flex justify-center items-center">
                            <LoadingIcon className="fill-icon-disabled animate-spin" />
                          </div>
                        </div>
                      ) : (
                        <div className="whitespace-pre-wrap">{translatedTextNegativePrompt}</div>
                      )}
                    </div>
                  )}
                </div>

                <textarea
                  ref={setAutoResizeRef(negativePromptRef)}
                  value={item.negativePrompt}
                  placeholder="Write negative prompt"
                  className="w-full border p-2 rounded mb-2 border-[#171717]/20 outline-none overflow-hidden"
                  onChange={(e) => {
                    onChange({
                      ...item,
                      negativePrompt: e.target.value,
                      isDaft: true,
                    });
                  }}
                />

                {/* #region select characters */}
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    {listCharacter.length > 0 && (
                      <SelectMultiple
                        disabled={selectedModel === EAiBaseModelGenImageType.DREAM_BOOTH}
                        customClassName={`text-[14px] !w-[250px] !border-[1px] mb-1 ${
                          selectedModel === EAiBaseModelGenImageType.DREAM_BOOTH
                            ? "hover:cursor-default"
                            : ""
                        }`}
                        defaultValue={selectedCharactersWithAvatar.map((fc) => fc.uuid)}
                        options={listCharacter
                          .filter((listItem) =>
                            selectedModel === EAiBaseModelGenImageType.SDXL_4_OPT
                              ? listItem.type === "sdxl"
                              : listItem.type === "flux"
                          )
                          .map((listItem) => ({
                            label: listItem.character,
                            value: listItem.uuid,
                          }))}
                        onChange={(values: (string | number)[], e) =>
                          handleCharacterChange(values, e)
                        }
                        placeholder="Select Characters"
                      />
                    )}
                    {/* #region Add Character */}
                    <Button
                      className="btn btn-primary px-3 py-[10px] rounded-lg btn-md"
                      onClick={() => {
                        setIsAddCharacterModalOpen(true);
                      }}
                    >
                      Add Character
                    </Button>
                    <div className="flex gap-2">
                      {selectedCharactersWithAvatar.map((char, index) => {
                        const avatarCharacter = allCharactersCombined.find(
                          (c) => c.id === Number(char.characterId)
                        );
                        return (
                          <div key={index} className="flex flex-col items-center">
                            {avatarCharacter?.avatar === "" ? (
                              <div className="flex justify-center items-center w-10 h-10 mx-auto">
                                <RandomIcon />
                              </div>
                            ) : (
                              <img
                                src={avatarCharacter?.avatar}
                                alt={char.character}
                                className="w-10 h-10 object-cover cursor-pointer"
                                onClick={() => {
                                  setSelectedAvatar(avatarCharacter?.avatar || "");
                                  setSelectIdCharacter(avatarCharacter?.id || 0);
                                  setSelectType(char.type);
                                  setIsDetailCharacterModalOpen(true);
                                }}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Displays avatars of selected characters*/}
                </div>
                {/* #endregion sketch */}
                <div className="flex items-center gap-3 mb-[10px] mt-[10px]">
                  <div className="relative">
                    <Button
                      className="btn btn-primary px-3 py-[10px]  w-[135px] rounded-lg max-h-[40px] btn-md "
                      onClick={() => {
                        setIsSketchModalOpen(true);
                        setSketchModalType(EAiFrameImageSizeType.CONTROLNET_CANNY);
                      }}
                      disabled={isDisableControlNetCanny}
                    >
                      Controlnet Canny
                    </Button>
                    <div className="absolute w-[20px] h-[20px] flex items-center justify-center top-[-10px] right-[-10px] text-white bg-gray-600 shadow-lg rounded-full border border-gray-300 box-shadow-lg text-[10px]">
                      {numbeControlNetCannyImage}
                    </div>
                  </div>
                  {item.controlNetCannyImages &&
                    item.controlNetCannyIndex !== null &&
                    item.controlNetCannyImages.length > 0 && (
                      <div className="relative flex items-center gap-2">
                        <img
                          src={item.controlNetCannyImages[item.controlNetCannyIndex]?.image}
                          alt="Controlnet Canny Image"
                          className="border w-[50px] h-[50px] rounded-lg object-contain"
                          onClick={() => {
                            setIsDetailSketchModalOpen(true);
                            setSketchModalType(EAiFrameImageSizeType.CONTROLNET_CANNY);
                          }}
                        />
                        <Button
                          onClick={() =>
                            handleUnselectSketchImage(EAiFrameImageSize3Type.CONTROLNET_CANNY)
                          }
                        >
                          <MinusIconSx />
                        </Button>
                        <p className="text-[14px] font-bold">ControlNet Strength</p>
                        {/* New input for Controlnet Canny */}
                        <input
                          type="text"
                          value={controlNetStrengthCanny}
                          onChange={(e) => handleSketchInputChange(e, setControlNetStrengthCanny)}
                          onBlur={() =>
                            handleSketchInputBlur(
                              controlNetStrengthCanny,
                              setControlNetStrengthCanny
                            )
                          }
                          className="input-md input-border w-[80px] !border-[1px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90"
                        />
                      </div>
                    )}
                </div>

                <div className="flex items-center gap-3 mb-[10px] mt-[10px]">
                  <div className="relative">
                    <Button
                      className="btn btn-primary px-3 py-[10px]  w-[135px] rounded-lg max-h-[40px] btn-md "
                      onClick={() => {
                        setIsSketchModalOpen(true);
                        setSketchModalType(EAiFrameImageSizeType.CONTROLNET_DEPTH);
                      }}
                      disabled={isDisableControlnetDepth}
                    >
                      Controlnet Depth
                    </Button>
                    <div className="absolute w-[20px] h-[20px] flex items-center justify-center top-[-10px] right-[-10px] text-white bg-gray-600 shadow-lg rounded-full border border-gray-300 box-shadow-lg text-[10px]">
                      {numberControlNetDepthImage}
                    </div>
                  </div>
                  {item.controlNetDepthImages &&
                    item.controlNetDepthIndex !== null &&
                    item.controlNetDepthImages.length > 0 && (
                      <div className="relative flex items-center gap-2">
                        <img
                          src={item.controlNetDepthImages[item.controlNetDepthIndex]?.image}
                          alt="Sketch Image"
                          className="border w-[50px] h-[50px] rounded-lg object-contain"
                          onClick={() => {
                            setIsDetailSketchModalOpen(true);
                            setSketchModalType(EAiFrameImageSizeType.CONTROLNET_DEPTH);
                          }}
                        />
                        <Button
                          onClick={() =>
                            handleUnselectSketchImage(EAiFrameImageSize3Type.CONTROLNET_DEPTH)
                          }
                        >
                          <MinusIconSx />
                        </Button>
                        <p className="text-[14px] font-bold">ControlNet Strength</p>
                        {/* New input for sketch image */}
                        <input
                          type="text"
                          value={controlNetStrengthDepth}
                          onChange={(e) => handleSketchInputChange(e, setControlNetStrengthDepth)}
                          onBlur={() =>
                            handleSketchInputBlur(
                              controlNetStrengthDepth,
                              setControlNetStrengthDepth
                            )
                          }
                          className="input-md input-border w-[80px] !border-[1px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90"
                        />
                      </div>
                    )}
                </div>

                {/* Seed Number: */}
                <div className="flex items-center gap-[10px]">
                  <div className="text-[#171717] font-bold text-md whitespace-nowrap">
                    Seed Number:
                  </div>
                  <input
                    type="text"
                    value={seedNumber || ""}
                    onChange={(e) => {
                      const numericValue = e.target.value.replace(/\D/g, "");
                      if (!numericValue) {
                        setSeedNumber(null);
                        onChange({
                          ...item,
                          seed: null,
                          isDaft: true,
                        });
                        return;
                      }
                      const bigSeed = new BigNumber(numericValue);
                      if (
                        !bigSeed.isNaN() &&
                        (bigSeed.isZero() || bigSeed.isGreaterThan(MAX_SEED_NUMBER))
                      )
                        return;
                      setSeedNumber(bigSeed.toFixed());
                      onChange({
                        ...item,
                        seed: bigSeed.toFixed(),
                        isDaft: true,
                      });
                    }}
                    className="input-md input-border w-[225px] !border-[1px] mr-[25px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90"
                  />
                </div>

                {/* CFG Scale: */}
                <div className="flex items-center gap-[10px] mt-[10px]">
                  <div className="text-[#171717] font-bold text-md whitespace-nowrap">
                    CFG Scale:
                  </div>
                  <Input
                    onChange={(e) => handleChangeInput(e, "cfgScale")}
                    onBlur={(e) => handleBlurInput(e, "cfgScale")}
                    value={cfgScaleNumber}
                    className="input-md input-border w-[180px] !border-[1px] mr-[25px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90"
                    data-maximum="100"
                  />
                </div>

                {/* Steps: */}
                <div className="flex items-center gap-[10px] mt-[10px]">
                  <div className="text-[#171717] font-bold text-md whitespace-nowrap">Steps:</div>
                  <Input
                    onChange={(e) => handleChangeInput(e, "steps")}
                    onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
                    onBlur={(e) => handleBlurInput(e, "steps")}
                    value={formatCommaNumber(deFormatCommaNumber(stepsNumber))}
                    className="input-md input-border w-[180px] !border-[1px] mr-[25px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90"
                    data-maximum="100"
                  />
                </div>

                {/* #region number of images */}
                <div className="flex items-center gap-[10px] mt-[10px]">
                  <div className="text-[#171717] font-bold text-md whitespace-nowrap">
                    Number of images:
                  </div>
                  <input
                    type="text"
                    value={numberOfImages}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");

                      if (value === "") {
                        setNumberOfImages("");
                        onChange({
                          ...item,
                          numberOfImages: "",
                          isDaft: true,
                        });
                        return;
                      }

                      const newNumber = parseInt(value, 10);
                      if (!isNaN(newNumber) && newNumber >= 1) {
                        setNumberOfImages(newNumber);
                        onChange({
                          ...item,
                          numberOfImages: newNumber,
                          isDaft: true,
                        });
                      }
                    }}
                    className="input-md input-border w-[80px] !border-[1px] mr-[25px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90"
                  />
                </div>

                {/* #region image size */}
                <div className="flex items-center gap-[10px] mt-3">
                  <div className="text-[#171717] font-bold text-md">Image size:</div>
                  <div className="flex items-center gap-3">
                    <SelectBox
                      customClassName={classNames("text-[14px] !w-[150px] !border-[1px]", {
                        "!bg-gray-100 hover:cursor-default":
                          imageSizeType === EAiFrameImageSize3Type.CONTROLNET_CANNY ||
                          imageSizeType === EAiFrameImageSize3Type.CONTROLNET_DEPTH,
                      })}
                      options={
                        item.controlNetDepthIndex !== null || item.controlNetCannyIndex !== null
                          ? [
                              {
                                label: "Controlnet Canny",
                                value: EAiFrameImageSize3Type.CONTROLNET_CANNY,
                              },
                              {
                                label: "Controlnet Depth",
                                value: EAiFrameImageSize3Type.CONTROLNET_DEPTH,
                              },
                            ]
                          : IMAGE_SIZE_OPTIONS.map((opt) => ({
                              label: opt.label,
                              value: opt.value,
                            }))
                      }
                      defaultValue={imageSizeType}
                      disabled={
                        imageSizeType === EAiFrameImageSize3Type.CONTROLNET_CANNY ||
                        imageSizeType === EAiFrameImageSize3Type.CONTROLNET_DEPTH
                      }
                      onChange={(value) => handleSizeTypeChange(value as ImageSizeType)}
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-[#171717]">W:</span>
                      <input
                        type="text"
                        value={tempImageWidth}
                        disabled={
                          imageSizeType === EAiFrameImageSize3Type.DEFAULT ||
                          imageSizeType === EAiFrameImageSize3Type.CONTROLNET_CANNY ||
                          imageSizeType === EAiFrameImageSize3Type.CONTROLNET_DEPTH
                        }
                        onChange={handleWidthChange}
                        onBlur={handleWidthBlur}
                        className={classNames(
                          "input-md input-border w-[80px] !border-[1px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90",
                          {
                            "bg-gray-100":
                              imageSizeType === EAiFrameImageSize3Type.DEFAULT ||
                              imageSizeType === EAiFrameImageSize3Type.CONTROLNET_CANNY ||
                              imageSizeType === EAiFrameImageSize3Type.CONTROLNET_DEPTH,
                          }
                        )}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[#171717]">H:</span>
                      <input
                        type="text"
                        value={tempImageHeight}
                        disabled={
                          imageSizeType === EAiFrameImageSize3Type.DEFAULT ||
                          imageSizeType === EAiFrameImageSize3Type.CONTROLNET_CANNY
                        }
                        onChange={handleHeightChange}
                        onBlur={handleHeightBlur}
                        className={classNames(
                          "input-md input-border w-[80px] !border-[1px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90",
                          {
                            "bg-gray-100":
                              imageSizeType === EAiFrameImageSize3Type.DEFAULT ||
                              imageSizeType === EAiFrameImageSize3Type.CONTROLNET_CANNY,
                          }
                        )}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-[10px] mt-3">
                  <div className="text-[#171717] font-bold text-md">Model:</div>
                  <SelectBox
                    customClassName={classNames("text-[14px] !w-[250px] !border-[1px]", {
                      "!bg-gray-100 hover:cursor-default":
                        imageSizeType === EAiFrameImageSize3Type.CONTROLNET_DEPTH,
                    })}
                    options={BASE_MODEL_OPTIONS.map((opt) => ({
                      label: opt.label,
                      value: opt.value,
                    }))}
                    disabled={imageSizeType === EAiFrameImageSize3Type.CONTROLNET_DEPTH}
                    defaultValue={selectedModel}
                    onChange={(value) => {
                      setSelectedModel(value as EAiBaseModelGenImageType);
                      onChange({ ...item, isDaft: true });
                    }}
                  />
                </div>
                <div className="flex gap-3 justify-end mt-[10px]">
                  <Button
                    className="btn btn-primary px-3 py-[10px]  w-[100px] rounded-lg max-h-[40px] btn-md "
                    disabled={isDisableSave}
                    onClick={handleSave}
                  >
                    Save
                  </Button>
                  {item.imageGenerateType === "one" && isGenerating ? (
                    <Button
                      className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] btn-md"
                      onClick={async () => {
                        await onStopGenerate(index, item);
                      }}
                      disabled={stoppingIndices.includes(index)}
                    >
                      {stoppingIndices.includes(index) ? "Stopping..." : "Stop Generate"}
                    </Button>
                  ) : isWaiting ? (
                    <Button
                      className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] btn-md"
                      onClick={() => {
                        handleOpenModalCancelWaiting(item.orderWaitingId);
                      }}
                      disabled={stoppingIndices.includes(index)}
                    >
                      Waiting ({item.orderWaitingNumber})
                    </Button>
                  ) : (
                    <Button
                      className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] btn-md"
                      disabled={isDisableGenerate}
                      onClick={() => {
                        const heightToUse =
                          imageSizeType === EAiFrameImageSize3Type.DEFAULT
                            ? 720
                            : roundToNearestEightAndValidate(
                                parseInt(tempImageHeight, 10),
                                Infinity,
                                200
                              );
                        const widthToUse =
                          imageSizeType === EAiFrameImageSize3Type.DEFAULT
                            ? 1280
                            : roundToNearestEightAndValidate(parseInt(tempImageWidth, 10), 688, 8);
                        setPendingGenerateParams({
                          index,
                          item: {
                            ...item,
                            imageHeight: heightToUse,
                            imageWidth: widthToUse,
                            isDaft: false,
                          },
                        });
                        setIsGenGPUModalOpen(true);
                      }}
                    >
                      {isRegGenerating ? "Generating..." : "Generate Image"}
                    </Button>
                  )}

                  <Button
                    className="btn btn-primary px-3 py-[10px]  w-[100px] rounded-lg max-h-[40px] btn-md "
                    onClick={async () => {
                      await onDelete(index, item);
                    }}
                    disabled={isGenerating || hasAction}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          </>
        </div>

        {cancelWaitingId !== undefined && (
          <AnnoucementModal
            title="Would you like to cancel your wait request for image generation?"
            onConfirmHandler={handleOnConfirm}
            container={document.body}
            onCancelHandler={onCloseCancelWaiting}
          />
        )}
        <ModalSelectImage3
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          item={item}
          useCharacter={useCharacter || []}
          selectedIndex={item.imageIndex}
          cutId={String(item?.id)}
          idImage={Number(idImage3)}
          index={index}
          onImageSelect={(newIndex) => {
            onChange({ ...item, imageIndex: newIndex });
          }}
          fetchListFrame={fetchListFrame}
          isGenerating={isGenerating || isWaiting}
        />
        {/* Export Modal */}
        <ModalDownImage
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
          onConfirm={(selectedOption) => exportToImage(selectedOption)}
          type={exportType}
        />

        <ModalKO
          isOpen={showKOModal}
          onClose={() => setShowKOModal(false)}
          translatedText={translatedText}
          isLoading={isTranslating}
        />

        <SketchModal
          isOpen={isSketchModalOpen}
          onClose={() => setIsSketchModalOpen(false)}
          cutId={item?.id}
          listSketchImage={
            sketchModalType === EAiFrameImageSizeType.CONTROLNET_CANNY
              ? listControlNetCannyImage
              : listControlNetDepthImage
          }
          controlNetCannyIndex={
            sketchModalType === EAiFrameImageSizeType.CONTROLNET_CANNY
              ? item.controlNetCannyIndex
              : item.controlNetDepthIndex
          }
          listCharacter={listCharacter}
          fetchListFrame={fetchListFrame}
          sketchModalType={sketchModalType}
          setWidthHeight={(width, height) => {
            setTempImageWidth(width.toString());
            setTempImageHeight(height.toString());
            onChange({
              ...item,
              imageWidth: width,
              imageHeight: height,
              isDaft: true,
            });
          }}
        />
        <InpaintNormalModal
          isOpen={isInpaintModalOpen}
          onClose={() => setIsInpaintModalOpen(false)}
          cut={item}
          listCharacter={listCharacter}
          fetchListFrame={fetchListFrame}
        />
        <DetailCharacterModal
          image={selectedAvatar}
          idCharacter={selectIdCharacter}
          type={selectType}
          isOpen={isDetailCharacterModalOpen}
          onClose={() => setIsDetailCharacterModalOpen(false)}
        />
        <DetailCharacterModal
          isOpen={isDetailSketchModalOpen}
          onClose={() => setIsDetailSketchModalOpen(false)}
          image={
            sketchModalType === EAiFrameImageSizeType.CONTROLNET_CANNY
              ? item?.controlNetCannyImages?.[item?.controlNetCannyIndex ?? 0]?.image || ""
              : item?.controlNetDepthImages?.[item?.controlNetDepthIndex ?? 0]?.image || ""
          }
          showDetailLink={false}
          imageWidth={
            sketchModalType === EAiFrameImageSizeType.CONTROLNET_CANNY
              ? item?.controlNetCannyImages?.[item?.controlNetCannyIndex ?? 0]?.imageWidth
              : item?.controlNetDepthImages?.[item?.controlNetDepthIndex ?? 0]?.imageWidth
          }
          imageHeight={
            sketchModalType === EAiFrameImageSizeType.CONTROLNET_CANNY
              ? item?.controlNetCannyImages?.[item?.controlNetCannyIndex ?? 0]?.imageHeight
              : item?.controlNetDepthImages?.[item?.controlNetDepthIndex ?? 0]?.imageHeight
          }
        />
        <AddCharacterInCutModal
          isOpen={isAddCharacterModalOpen}
          onClose={() => setIsAddCharacterModalOpen(false)}
          onSave={handleAddCharacter}
          characterFlux={characterFlux}
          listCharacter={listCharacter}
        />
        <GenGPUModal
          isOpen={isGenGPUModalOpen}
          selectedGpu={undefined}
          onClose={() => {
            setIsGenGPUModalOpen(false);
            setPendingGenerateParams(null);
          }}
          onConfirm={async (gpuType: string) => {
            if (pendingGenerateParams) {
              await onGen(pendingGenerateParams.index, {
                ...pendingGenerateParams.item,
                ...(gpuType && { gpuType }),
              } as Cut & { gpuType?: string });
            }
            setIsGenGPUModalOpen(false);
            setPendingGenerateParams(null);
          }}
        />
      </>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.index === nextProps.index &&
      prevProps.item === nextProps.item &&
      prevProps.listCharacter === nextProps.listCharacter &&
      prevProps.id === nextProps.id &&
      prevProps.characterFlux === nextProps.characterFlux &&
      prevProps.aiWebtoonStory === nextProps.aiWebtoonStory &&
      prevProps.configBorderDefault === nextProps.configBorderDefault
    );
  }
);

SceneFrameItem3.displayName = "SceneFrameItem3";

export default SceneFrameItem3;
