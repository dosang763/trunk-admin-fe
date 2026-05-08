import { SceneFrameGen, Status } from "@/app/API/AIChapterService.type";
import { AIChapterService3 } from "@/app/API/AIChapterService3";
import {
  Cut,
  EAiBaseModelGenImageType,
  EAiCutChapter3Type,
  IBorderConfig,
  IResGetByIDChapter3,
  SceneFrame3,
} from "@/app/API/AIChapterService3.type";
import { Character } from "@/app/API/CharacterService.type";
import { TestingService } from "@/app/API/Testing";
import { EGpuType } from "@/app/API/AIGenImage3.type";
import { EAiWebtoonCharacterType } from "@/app/API/Testing.type";
import { Button } from "@/app/components/bases/Button";
import Tooltip from "@/app/components/bases/Tooltip";
import ConfigurationSection2 from "@/app/components/commons/ConfigurationSection2";
import NotFound from "@/app/components/commons/NotFound";
import DownloadSceneEdited3 from "@/app/components/download-scene3/DownloadSceneEdited3";
import PreviewScene from "@/app/components/download-scene3/PreviewScene";
import PreviewSceneEditedOnly from "@/app/components/download-scene3/PreviewSceneEditedOnly";
import PreviewSceneWithoutItem from "@/app/components/download-scene3/PreviewSceneWithoutItem";
import SceneOnly3 from "@/app/components/download-scene3/SceneOnly3";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import PlusIconWhite from "@/app/components/icons/PlusIconWhite";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import { FontSettings, measureTextWidth } from "@/app/components/ListChapById3";
import AddCutDetailModal from "@/app/components/modals/modal-image3/AddCutDetailModal";
import AddCutModal from "@/app/components/modals/modal-image3/AddCutModal";
import AddSceneDetailModal from "@/app/components/modals/modal-image3/AddSceneDetailModal";
import AddSceneModal from "@/app/components/modals/modal-image3/AddSceneModal";
import EditTitleScene from "@/app/components/modals/modal-image3/EditTitleScene";
import GenGPUModal from "@/app/components/modals/modal-image3/GenGPUModal";
import ModalPreview3 from "@/app/components/modals/modal-preview/ModalPreview3";
import ModalSetColor from "@/app/components/modals/ModalSetColor";
import SceneFrameAll from "@/app/components/SceneFrameAll";
import SceneFrameInpaint from "@/app/components/SceneFrameInpaint";
import SceneFrameItem3 from "@/app/components/SceneFrameItem3";
import { modalSliceActions } from "@/app/features/modal/modal";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import { useChapterUpdate } from "@/app/hooks/useChapterUpdate";
import axios from "axios";
import { default as classNames, default as cn } from "classnames";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface EnhancedSceneFrame extends SceneFrameGen {
  image?: string;
  input?: string;
  general?: string;
  character1?: string;
  prompt?: string;
  character2?: string;
  prompt2?: string;
  statusGenerateImage?: string;
}

const AIImagePage3 = () => {
  const router = useRouter();
  const { idStory3, idImage3 } = router.query;

  const dispatch = useAppDispatch();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [statusChapter, setStatusChapter] = useState<Status | null>(null);
  const [data, setData] = useState<IResGetByIDChapter3>();
  const [dataOriginal, setDataOriginal] = useState<IResGetByIDChapter3>();
  const [listFrame, setListFrame] = useState<SceneFrame3[]>([]);
  const [listCut, setListCut] = useState<Cut[]>([]);
  const [listCharacter, setListCharacter] = useState<
    IResGetByIDChapter3["aiWebtoonStory"]["characters"]
  >([]);
  const uploadedEffectsRef = useRef<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingCut, setLoadingCut] = useState(false);
  const [loadingStop, setLoadingStop] = useState(false);
  const [isRendered, setIsRendered] = useState(false);

  const [allCharactersFlux, setAllCharactersFlux] = useState<Character[]>([]);
  const [allCharactersSDXL, setAllCharactersSDXL] = useState<Character[]>([]);
  const [useCharacter, setUseCharacter] = useState<IResGetByIDChapter3["characters"]>([]);
  const [fontSettings, setFontSettings] = useState<FontSettings>({
    fontFamily: "Anime Ace",
    fontStyle: "normal",
    fontSize: 12,
    fontWeight: "regular",
  });
  const prevRes = useRef<any>();
  const [stoppingIndices, setStoppingIndices] = useState<number[]>([]);
  const [isOpenPreview, setIsOpenPreview] = useState(false);
  const [isOpenSetColor, setIsOpenSetColor] = useState(false);
  const [bgColor, setBgColor] = useState(data?.bgColor || "#FFFFFF");
  const [isAddSceneModalOpen, setIsAddSceneModalOpen] = useState(false);
  const [isAddSceneDetailModalOpen, setIsAddSceneDetailModalOpen] = useState(false);
  const [isAddCutDetailModalOpen, setIsAddCutDetailModalOpen] = useState(false);
  const [isAddCutModalOpen, setIsAddCutModalOpen] = useState(false);
  const [selectedSceneIndex, setSelectedSceneIndex] = useState<number | null>(null);
  const [selectedCutIndex, setSelectedCutIndex] = useState<number | null>(null);
  const [selectedOrderOfCut, setSelectedOrderOfCut] = useState<number | null>(null);
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({});
  const [isEditSceneModalOpen, setIsEditSceneModalOpen] = useState(false);
  const [currentSceneTitle, setCurrentSceneTitle] = useState("");
  const [cutIndexAdd, setCutIndexAdd] = useState<number>(0);
  const [addCutOfScene, setAddCutOfScene] = useState<number>(0);
  const [lastCutOrder, setLastCutOrder] = useState<number>(0);
  const [cutId, setCutId] = useState<number | null>(null);
  const indexCutRef = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [isFirstCut, setIsFirstCut] = useState(false);
  const [areAllSectionsOpen, setAreAllSectionsOpen] = useState(false);
  const [isNotFound, setIsNotFound] = useState<boolean>(false);
  const [configBorderDefault, setConfigBorderDefault] = useState<IBorderConfig | null>(null);
  const [isGenGPUModalOpen, setIsGenGPUModalOpen] = useState(false);

  const handleSetBackground = (color: string) => {
    if (!data?.id) return;
    AIChapterService3.updateBgColor(data.id, { bgColor: color }).then(() => setBgColor(color));
  };

  useEffect(() => {
    if (data?.bgColor) setBgColor(data?.bgColor);
  }, [data?.bgColor]);

  const fetchAllCharactersFlux = useCallback(async () => {
    if (idStory3 === undefined) return;
    try {
      setLoading(true);
      const res = await TestingService.allCharacterTrainedByType(EAiWebtoonCharacterType.FLUX);
      setAllCharactersFlux(res.data.data);
    } catch (error: unknown) {
      console.error("Error fetching character list:", error);
    } finally {
      setLoading(false);
    }
  }, [idStory3]);

  const fetchAllCharactersSDXL = useCallback(async () => {
    if (idStory3 === undefined) return;
    try {
      setLoading(true);
      const res = await TestingService.allCharacterTrainedByType(EAiWebtoonCharacterType.SDXL);
      setAllCharactersSDXL(res.data.data);
    } catch (error: unknown) {
      console.error("Error fetching character list:", error);
    } finally {
      setLoading(false);
    }
  }, [idStory3]);

  const fetchListFrame = useCallback(async () => {
    try {
      if (!idImage3 || !idStory3) return;

      const [res] = await Promise.all([AIChapterService3.getById3(Number(idImage3))]);

      uploadedEffectsRef.current = res.data.data.aiWebtoonStory.effects;

      setConfigBorderDefault({
        borderColor: res.data.data.aiWebtoonStory.borderColor,
        borderType: res.data.data.aiWebtoonStory.borderType,
        borderWeight: res.data.data.aiWebtoonStory.borderWeight,
      });

      if (res.data.data.scenes.length === 0) {
        setIsRendered(true);
      }

      if (JSON.stringify(prevRes.current) !== JSON.stringify(res)) {
        setIsNotFound(false);
        setListFrame((prevFrames) => {
          if (prevFrames.length > 0) {
            return res.data.data.scenes.map((itemBE) => {
              const itemLocal = prevFrames.find((newFrame) => newFrame.id === itemBE.id);

              return {
                ...(itemLocal
                  ? {
                      ...itemBE,
                      isDaft: itemLocal.isDaft,
                      description: itemLocal.description,
                      generalPrompt: itemLocal.prompt,
                      numberOfImages: itemLocal.numberOfImages,
                      imageHeight: itemLocal.height,
                      imageWidth: itemLocal.width,
                      negativePrompt: itemLocal.negativePrompt,
                      danbooruPrompt: itemLocal.danbooruPrompt,
                      negativeDescription: itemLocal.negativeDescription,
                      info: itemLocal.info,
                      seed: itemLocal.seed,
                      steps: Number(itemLocal.steps),
                      cfgScale: Number(itemLocal.cfgScale),
                      imageSizeType: itemLocal.imageSizeType,
                      baseModel: itemLocal.baseModel,
                    }
                  : itemBE),
              };
            });
          }
          return res.data.data.scenes;
        });

        setListCut((prevCuts) => {
          const newCuts = res.data.data.scenes.flatMap((scene) =>
            scene.cuts.map((itemBE) => {
              const itemLocal = prevCuts.find((cut) => cut.id === itemBE.id);

              if (!itemLocal) return itemBE;

              if (JSON.stringify(itemLocal) === JSON.stringify(itemBE)) {
                return itemLocal;
              }

              return {
                ...itemBE,
                isDaft: itemLocal.isDaft,
                description: itemLocal.description,
                generalPrompt: itemLocal.generalPrompt,
                numberOfImages: itemLocal.numberOfImages,
                characters: itemLocal.characters,
                imageHeight: itemLocal.imageHeight,
                imageWidth: itemLocal.imageWidth,
                negativePrompt: itemLocal.negativePrompt,
                danbooruPrompt: itemLocal.danbooruPrompt,
                negativeDescription: itemLocal.negativeDescription,
                info: itemLocal.info || "",
                seed: itemLocal.seed || null,
                steps: Number(itemLocal.steps),
                cfgScale: Number(itemLocal.cfgScale),
                imageSizeType: itemLocal.imageSizeType,
                baseModel: itemLocal.baseModel,
              };
            })
          );

          // Ensure new cuts are initialized correctly
          const initializedCuts = newCuts.map((cut) => ({
            ...cut,
            isDaft: cut.isDaft || false,
            description: cut.description || "",
            generalPrompt: cut.generalPrompt || "",
            numberOfImages: cut.numberOfImages || 0,
            characters: cut.characters || [],
            imageHeight: cut.imageHeight || 0,
            imageWidth: cut.imageWidth || 0,
            negativePrompt: cut.negativePrompt || "",
            danbooruPrompt: cut.danbooruPrompt || "",
            negativeDescription: cut.negativeDescription || "",
            info: cut.info || "",
            seed: cut.seed || null,
            steps: Number(cut.steps),
            cfgScale: Number(cut.cfgScale),
            imageSizeType: cut.imageSizeType,
            baseModel: cut.baseModel,
          }));

          return initializedCuts;
        });

        setData(res.data.data);
        setDataOriginal(JSON.parse(JSON.stringify(res.data.data)));
        setStatusChapter(res.data.data.statusGenerateImage);
        setUseCharacter(res.data.data.characters);
        setListCharacter(res.data.data.aiWebtoonStory.characters);
        setFontSettings({
          fontFamily: String(res.data.data.aiWebtoonStory.fontFamily),
          fontStyle: String(res.data.data.aiWebtoonStory.fontStyle),
          fontSize: Number(res.data.data.aiWebtoonStory.fontSize),
          fontWeight: String(res.data.data.aiWebtoonStory.fontWeight),
        });
      }
      prevRes.current = res;
    } catch (error: any) {
      console.error("Error fetching story list:", error);
      // if (
      //   axios.isAxiosError(error) &&
      //   error?.response?.data?.message?.message?.includes("Chapter not found")
      // ) {
      //   router.push(`/ai-management/image-3/${idStory3}`);
      // }

      const notFound = error?.response?.data?.type === "ai-webtoon-chapter/not-found";
      setIsNotFound(notFound);
    }
  }, [idImage3, idStory3]);

  /* api scene*/

  const handleAddScene = async (indexSceneFrame: number, sceneName: string) => {
    try {
      const res = await AIChapterService3.addScene3(Number(idImage3), {
        title: sceneName,
        order: indexSceneFrame + 1,
        cutIds: [],
      });
      if (res) {
        fetchListFrame();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Scene added successfully",
            description: "",
            type: "success",
          })
        );
      }
    } catch (error) {
      fetchListFrame();
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Failed to add scene",
            type: "danger",
          })
        );
      }
    }
  };

  const handleAddCutDetail = async (type: EAiCutChapter3Type, order: number) => {
    try {
      const response = await AIChapterService3.addCut3(Number(selectedOrderOfCut), {
        type,
        order: order,
      });

      if (response) {
        await fetchListFrame();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Success",
            description: "Cut added successfully",
            type: "success",
          })
        );
        const newCutIdDetail = response.data.cutId;
        setCutId(newCutIdDetail);
    // Scroll to the newly added cut
        // nextTick(() => {
        //   const newCutElement = document.getElementById(`cut-${newCutIdDetail}-${addCutOfScene}`);
        //   if (newCutElement) {
        //     newCutElement.scrollIntoView({ behavior: "smooth" });
        //   }
        // });
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Failed to add cut",
            type: "danger",
          })
        );
      }
    } catch (error) {
      await fetchListFrame();
      console.error("Error adding cut:", error);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "Failed to add cut",
          type: "danger",
        })
      );
    } finally {
      setIsAddCutDetailModalOpen(false);
      // nextTick(() => {
      //   indexCutRef.current[order]?.scrollIntoView({ behavior: "smooth" });
      // });
    }
  };

  const handleAddCut = async (type: EAiCutChapter3Type, order: number) => {
    try {
      const response = await AIChapterService3.addCut3(Number(selectedOrderOfCut), {
        type,
        order,
      });
      if (response) {
        await fetchListFrame();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Success",
            description: "Cut added successfully",
            type: "success",
          })
        );
        const newCutId = response.data.cutId;
        setCutId(newCutId);

    // Scroll to the newly added cut
        // nextTick(() => {
        //   const newCutElement = document.getElementById(`cut-${newCutId}-${addCutOfScene}`);
        //   if (newCutElement) {
        //     newCutElement.scrollIntoView({ behavior: "smooth" });
        //   }
        // });
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Failed to add cut",
            type: "danger",
          })
        );
      }
    } catch (error) {
      await fetchListFrame();
      console.error("Error adding cut:", error);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "Failed to add cut",
          type: "danger",
        })
      );
    } finally {
      setIsAddCutModalOpen(false);
    }
  };

  useEffect(() => {
    if (cutId) {
      const newCutElement = document.getElementById(`cut-${cutId}-${addCutOfScene}`);
      if (newCutElement) {
        newCutElement.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [cutId, addCutOfScene]);

  const handleAddSceneBetweenCut = async (
    sceneIndex: number,
    sceneName: string,
    cutIndex: number
  ) => {
    try {
      setLoading(true);
      // Ensure selectedSceneIndex is valid
      const orderScene = listFrame[sceneIndex].order;

      const cutsToMove =
        isFirstCut === true
          ? listFrame[sceneIndex].cuts.slice(cutIndex).map((cut) => cut.id.toString())
          : listFrame[sceneIndex].cuts.slice(cutIndex + 1).map((cut) => cut.id.toString());

      const res = await AIChapterService3.addScene3(Number(idImage3), {
        title: sceneName,
        order: orderScene + 1,
        cutIds: cutsToMove,
      });

      if (res) {
        await fetchListFrame();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Scene and Cuts moved successfully",
            description: "",
            type: "success",
          })
        );
      }
    } catch (error) {
      await fetchListFrame();
      console.error("Error in handleAddSceneBetweenCut:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = useCallback(
    async (index: number, item: SceneFrame3): Promise<void> => {
      setLoading(true);
      try {
        const response = await AIChapterService3.deleteScene3(Number(item.id));
        if (response) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Delete scene successfully",
              description: "",
              type: "success",
            })
          );
          setListFrame((prev) => prev.filter((_, idx) => idx !== index));

          // Update openSections to remove the deleted scene
          setOpenSections((prev) => {
            const newOpenSections = { ...prev };
            delete newOpenSections[index];

            // Adjust the keys of the remaining sections
            const adjustedSections: Record<number, boolean> = {};
            Object.keys(newOpenSections).forEach((key) => {
              const keyNumber = Number(key);
              if (keyNumber > index) {
                adjustedSections[keyNumber - 1] = newOpenSections[keyNumber];
              } else {
                adjustedSections[keyNumber] = newOpenSections[keyNumber];
              }
            });

            return adjustedSections;
          });
        } else {
          console.error("Failed to delete scene");
        }
      } catch (error) {
        if (axios.isAxiosError(error)) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: error?.response?.data?.message.message,
              type: "danger",
            })
          );
        } else {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: "Delete failed",
              type: "danger",
            })
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [dispatch]
  );

  const handleOpenConfirmApply = useCallback(
    async (index: number, item: SceneFrame3): Promise<void> => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content:
            "Are you sure you want to delete this Scene?\n All Background Images and Cuts will be deleted.",
          onActionHandler: () => handleDelete(index, item),
          confirmText: "Confirm",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px]  whitespace-pre-wrap !text-left",
        })
      );
    },
    [dispatch, handleDelete]
  );

  const handleSaveScene = useCallback(
    async (index: number, item: SceneFrame3, disableToast?: boolean) => {
      if (!idImage3) {
        return;
      }
      try {
        if (item.id) {
          const resOne = await AIChapterService3.updateScene3(Number(item.id), {
            title: item.title,
            description: item.description,
            prompt: item.prompt,
            numberOfImages: Number(item.numberOfImages),
            imageSizeType: item.imageSizeType,
            width: item.width,
            height: item.height,
          });
          if (resOne) {
            if (!disableToast) {
              dispatch(
                toastMessageActions.addToastMessage({
                  title: "Save successfully",
                  description: "",
                  type: "success",
                })
              );
            }

            await fetchListFrame();
          } else {
            throw new Error("Failed to save frame");
          }
        }
      } catch (error) {
        await fetchListFrame();
        if (axios.isAxiosError(error)) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: error?.response?.data?.message.message,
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
      }
    },
    [idImage3, dispatch, fetchListFrame]
  );

  /* api cut */
  const handleSaveOneCut = useCallback(
    async (index: number, item: Cut) => {
      if (!idImage3) return;
      setLoadingCut(true);
      try {
        const resOne = await AIChapterService3.saveOneCut({
          cuts: [
            {
              id: item.id,
              info: item.info,
              seed: item.seed || "",
              description: item.description,
              generalPrompt: item.generalPrompt ? item.generalPrompt : "",
              numberOfImages: Number(item.numberOfImages),
              characterUuids: item.characters,
              imageSizeType: item.imageSizeType,
              imageHeight: item.imageHeight,
              imageWidth: item.imageWidth,
              isPreview: item.isPreview,
              baseModel: item.baseModel,
              controlNetStrengthCanny: Number(item.controlNetStrengthCanny),
              negativePrompt: item.negativePrompt,
              danbooruPrompt: item.danbooruPrompt,
              negativeDescription: item.negativeDescription,
              steps: Number(item.steps),
              cfgScale: Number(item.cfgScale || 1),
              controlNetStrengthDepth: Number(item.controlNetStrengthDepth),
            },
          ],
        });
        if (resOne) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Save successfully",
              description: "",
              type: "success",
            })
          );
          fetchListFrame();
        }
      } catch (error) {
        fetchListFrame();
        if (axios.isAxiosError(error)) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: error?.response?.data?.message.message,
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
      } finally {
        setLoadingCut(false);
      }
    },
    [idImage3, dispatch, fetchListFrame]
  );

  const handleSaveAllCutNormal = async () => {
    setLoading(true);
    try {
      if (isDisableGenerateImageAll) {
        const promises = listFrame
          .filter((frame) => frame.isDaft)
          .map((frame) => handleSaveScene(-1, frame, true));

        await Promise.all(promises);
      }

      const normalCuts = listCut.filter((cut) => cut.type === EAiCutChapter3Type.NORMAL);
      // Prepare the payload for the API call
      const payload = {
        cuts: normalCuts.map((cut) => ({
          ...cut,
          id: cut.id,
          description: cut.description,
          generalPrompt: cut.generalPrompt ? cut.generalPrompt : null,
          numberOfImages: Number(cut.numberOfImages),
          characterUuids: cut.characters,
          imageSizeType: cut.imageSizeType,
          imageHeight: cut.imageHeight,
          imageWidth: cut.imageWidth,
          isPreview: cut.isPreview,
          baseModel: cut.baseModel,
          controlNetStrengthCanny: Number(cut.controlNetStrengthCanny),
          negativePrompt: cut.negativePrompt,
          danbooruPrompt: cut.danbooruPrompt,
          info: cut.info,
          seed: cut.seed,
          steps: Number(cut.steps),
          cfgScale: Number(cut.cfgScale),
        })),
      };
      const res = await AIChapterService3.saveOneCut(payload);
      if (res) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Save all successfully",
            description: "",
            type: "success",
          })
        );

        setListCut((prev) => prev.map((cut) => ({ ...cut, isDaft: false })));
        await fetchListFrame();
      } else throw res;
    } catch (error) {
      await fetchListFrame();
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message.message,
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
    } finally {
      setLoading(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleChangeFrame = useCallback((index: number, item: SceneFrame3 | null) => {
    setListFrame((prev) => {
      const newFrames = [...prev];
      if (item === null) {
        newFrames.splice(index, 1);
      } else {
        newFrames[index] = {
          ...item,
        };
      }

      return newFrames;
    });
  }, []);

  const handleChangeCut = useCallback((updatedCut: Cut) => {
    setListCut((prevCuts) => {
      return prevCuts.map((cut) => (cut.id === updatedCut.id ? { ...cut, ...updatedCut } : cut));
    });
  }, []);

  const handleDeleteCut = async (index: number, item: Cut) => {
    setLoadingCut(true);

    try {
      if (item.id) {
        const res = await AIChapterService3.deleteCut3(Number(item.id));
        if (res) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Delete successfully",
              description: "",
              type: "success",
            })
          );
          // Keep the current section open state
          const currentSectionIndex = listFrame.findIndex(
            (scene) => scene.id === item.aiWebtoonSceneChapterId
          );
          if (currentSectionIndex !== -1) {
            setOpenSections((prev) => ({
              ...prev,
              [currentSectionIndex]: true,
            }));
          }
          await fetchListFrame();
        } else throw res;
      } else {
        setListFrame((prev) => prev.filter((_, idx) => idx !== index));
      }
    } catch (error) {
      await fetchListFrame();
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Delete failed",
            type: "danger",
          })
        );
      }
    } finally {
      setLoadingCut(false);
    }
  };

  const handleGenerateAllCutNormal = async (gpuType?: EGpuType) => {
    try {
      setLoading(true);
      const res = await AIChapterService3.generateCut(Number(idImage3), {
        cutId: undefined,
        gpu: gpuType,
      });

      if (res) {
        setStatusChapter(Status.Generating);
        fetchListFrame();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Request generate images successfully",
            description: "",
            type: "success",
          })
        );
      } else throw res;
    } catch (error) {
      fetchListFrame();
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Generate failed",
            type: "danger",
          })
        );
      }
    } finally {
      setLoading(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleGenerateCutNormal = async (index: number, item: Cut) => {
    try {
      setLoadingCut(true);
      const res = await AIChapterService3.generateCut(Number(idImage3), {
        cutId: item.id,
        gpu: (item as any).gpuType,
      });

      if (res) {
        setStatusChapter(Status.Generating);
        fetchListFrame();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Request generate image successfully",
            description: "",
            type: "success",
          })
        );
      } else throw res;
    } catch (error) {
      await fetchListFrame();
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Generate failed",
            type: "danger",
          })
        );
      }
    } finally {
      setLoadingCut(false);
    }
  };
  const handleStopGenerateCut = async (index: number, item: Cut) => {
    try {
      setStoppingIndices((prev) => [...prev, index]);
      setLoadingStop(true);
      const res = await AIChapterService3.stopGenerateImages3({
        chapterId: Number(idImage3),
        cutId: item.id ?? null,
      });

      if (res) {
        await fetchListFrame();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Stop generate successfully",
            description: "",
            type: "success",
          })
        );
      } else throw res;
    } catch (error) {
      await fetchListFrame();
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Generate failed",
            type: "danger",
          })
        );
      }
    } finally {
      setStoppingIndices((prev) => prev.filter((i) => i !== index));
      setLoadingStop(false);
    }
  };
  const handleStopGenerateAll = async () => {
    try {
      setLoadingStop(true);
      const res = await AIChapterService3.stopGenerateImages3({
        chapterId: Number(idImage3),
        cutId: null,
      });

      if (res) {
        await fetchListFrame();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Stop generate successfully",
            description: "",
            type: "success",
          })
        );
      } else throw res;
    } catch (error) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error stopping generation",
          description: "Failed to stop image generation",
          type: "danger",
        })
      );
    } finally {
      setLoadingStop(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  const handleStopInpaintImages = async (index: number, item: Cut) => {
    try {
      setLoadingStop(true);
      const res = await AIChapterService3.stopInpaintImages(Number(item.id));

      if (res) {
        fetchListFrame();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Stop generate successfully",
            description: "",
            type: "success",
          })
        );
      } else throw res;
    } catch (error) {
      fetchListFrame();
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Generate failed",
            type: "danger",
          })
        );
      }
    } finally {
      setLoadingStop(false);
    }
  };
  const isFrameValid = (frame: SceneFrame3): boolean => {
    return !!frame.title && !!frame.numberOfImages;
    // !!frame.prompt && !!frame.description
  };

  const checkIsDisableSave = (item: Cut) => {
    const isFluxModel =
      item.baseModel === EAiBaseModelGenImageType.FLUX_NORMAL ||
      item.baseModel === EAiBaseModelGenImageType.FLUX_ADULT;
    const isAnimagineModel = item.baseModel === EAiBaseModelGenImageType.SDXL_4_OPT;
    const isDreamBoothModel = item.baseModel === EAiBaseModelGenImageType.DREAM_BOOTH;

    const isFluxPromptEmpty = !item.generalPrompt?.trim();
    const isAnimaginePromptEmpty = !item.danbooruPrompt?.trim();
    const isStepsEmpty = !String(item.steps)?.trim();
    const isCfgScaleEmpty = !String(item.cfgScale)?.trim();
    const isNumberOfImagesEmpty = !String(item.numberOfImages)?.trim();

    if (item.type === "inpaint") return false;
    if (isFluxModel && isFluxPromptEmpty) return true;
    if ((isAnimagineModel || isDreamBoothModel) && isAnimaginePromptEmpty) return true;
    if (isStepsEmpty) return true;
    if (isCfgScaleEmpty) return true;
    if (isNumberOfImagesEmpty) return true;
    return false;
  };

  const handleToggleSection = (index: number) => {
    setOpenSections((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleSaveSceneTitle = async (index: number, item: SceneFrame3, newTitle: string) => {
    const updatedItem = {
      ...item,
      title: newTitle,
    };
    await handleSaveScene(index, updatedItem);
  };

  useEffect(() => {
    fetchListFrame();

    const interval = setInterval(() => {
      fetchListFrame();
    }, 60000);

    return () => clearInterval(interval);
  }, [fetchListFrame]);

  useChapterUpdate(
    Number(idImage3),
    () => {
      fetchListFrame();
    },
    (error) => {
      console.error(error);
    }
  );

  useEffect(() => {
    Promise.all([fetchAllCharactersFlux(), fetchAllCharactersSDXL()]);
  }, [fetchAllCharactersFlux, fetchAllCharactersSDXL]);

  const openEditSceneModal = (index: number, title: string) => {
    setSelectedSceneIndex(index);
    setCurrentSceneTitle(title);
    setIsEditSceneModalOpen(true);
  };

  const toggleAllSections = () => {
    const newOpenState = !areAllSectionsOpen;
    setAreAllSectionsOpen(newOpenState);
    setOpenSections(
      listFrame.reduce((acc, _, index) => {
        acc[index] = newOpenState;
        return acc;
      }, {} as Record<number, boolean>)
    );
  };
  const allCharactersCombined = [...allCharactersFlux, ...allCharactersSDXL];

  const isDisableSaveAll = useMemo(() => {
    if (!listFrame?.length) return true;
    const isGenerating = data?.statusGenerateImage === Status.Generating;
    const hasInvalidFrame = !listFrame.every(isFrameValid);
    const hasInvalidCut = listCut.some(checkIsDisableSave);

    return loading || isGenerating || hasInvalidFrame || hasInvalidCut;
  }, [data?.statusGenerateImage, listCut, listFrame, loading]);

  const isDisableGenerateImageAll = useMemo(() => {
    if (!listFrame?.length) return true;
    const scenes = data?.scenes || [];

    const isGenerating = data?.statusGenerateImage === Status.Generating;
    const hasInvalidFrame = !listFrame.every(isFrameValid);
    const hasDraftCut = listCut?.some((cut) => cut.isDaft);

    const isDifferentContent = () => {
      if (listFrame.length !== scenes.length) return true;

      return listFrame.some((frame, index) => {
        const scene = scenes[index];
        return (
          frame.title !== scene.title || frame.numberOfImages !== scene.numberOfImages
          // frame.prompt !== scene.prompt ||
          // frame.description !== scene.description
        );
      });
    };

    return loading || isGenerating || hasInvalidFrame || hasDraftCut || isDifferentContent();
  }, [data?.scenes, data?.statusGenerateImage, listCut, listFrame, loading]);

  const isShowStopGenerate = useMemo(() => {
    const isGenerating = data?.statusGenerateImage === Status.Generating;

    return isGenerating;
  }, [data?.statusGenerateImage]);

  useEffect(() => {
    if (!loading && listFrame.length > 0) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsRendered(true);
        });
      });
    }
  }, [loading, listFrame]);

  if (loading) {
    return (
      <div className={cn("h-screen justify-center items-center flex")}>
        <div className="w-[54px] h-[57px] animate-spin ">
          <LoadingIcon />
        </div>
      </div>
    );
  }

  if (isNotFound) return <NotFound linkGoBack={`/ai-management/image-3/${idStory3}`} />;

  return (
    <DefaultLayout title="Admin List" description="Admin List">
      <div className="h-full pb-7 px-9 bg-white">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
          {`Admin > AI Webtoon > Generate Image >  ${
            data?.aiWebtoonStory.title ?? ""
          } > Chapter Listing > Generate Image`}
        </div>
        <div className="col-span-2 border-t">
          {/* Header */}
          <div className="flex justify-end mt-[10px] mb-[10px]">
            <div
              className={classNames("flex gap-2", {
                "items-end": statusChapter === Status.Generating,
              })}
            >
              <Button
                className="btn btn-primary px-3 py-[10px] rounded-lg "
                disabled={loading}
                onClick={() => setIsOpenSetColor(true)}
              >
                BG Color
              </Button>
              <a
                href={`/ai-management/image-3/${idStory3}/detail-image/preview/${idImage3}`}
                target="_blank"
                rel="noreferrer"
              >
                <Button
                  className="btn btn-primary px-3 py-[10px] rounded-lg "
                  disabled={
                    loading ||
                    listCut?.length === 0 ||
                    // isGenerateButtonDisabled ||
                    // listCut.some((cut) => cut.statusGenerateImage === Status.Generating) ||
                    !listCut.some((cut) => cut.isPreview)
                  }
                >
                  Preview
                </Button>
              </a>

              <Button
                className="btn btn-primary px-3 py-[10px] rounded-lg "
                disabled={loading}
                onClick={() => router.back()}
              >
                Go Back
              </Button>
              <Button
                className="btn btn-primary px-3 py-[10px] rounded-lg w-[100px]"
                disabled={isDisableSaveAll}
                onClick={handleSaveAllCutNormal}
              >
                Save
              </Button>

              {isShowStopGenerate ? (
                <Button
                  className="btn btn-primary px-3 py-[10px] rounded-lg"
                  disabled={loadingStop}
                  onClick={handleStopGenerateAll}
                >
                  Stop Generate
                </Button>
              ) : (
                <Button
                  disabled={isDisableGenerateImageAll}
                  className="btn btn-primary px-3 py-[10px] rounded-lg"
                  onClick={() => setIsGenGPUModalOpen(true)}
                >
                  Generate Image
                </Button>
              )}
            </div>
          </div>

          {!isRendered ? (
            <div className={cn("h-screen justify-center items-center flex")}>
              <div className="w-[54px] h-[57px] animate-spin ">
                <LoadingIcon />
              </div>
            </div>
          ) : (
            <>
              <div className="flex justify-between mt-[10px] mb-[10px]">
                <div>
                  <p className="font-bold text-[#171717]/90  text-[18px] ">{data?.title}</p>
                  <div className="flex gap-[10px]">
                    {useCharacter?.map((char, index) => {
                      const avatarCharacter = allCharactersCombined.find(
                        (c) => c.id === Number(char.characterId)
                      );

                      const textWidth = measureTextWidth(char?.character, "14px Arial"); // Adjust font as needed

                      return (
                        <div key={index} className="flex flex-col items-center gap-[10px]">
                          <img
                            src={avatarCharacter?.avatar}
                            alt={char?.character}
                            width="50px"
                            height="50px"
                            className="rounded-full object-cover w-[50px] h-[50px]"
                          />
                          {textWidth > 50 ? (
                            <Tooltip
                              message={char?.character}
                              className="text-[12px] overflow-visible z-50"
                              suffixClassName=" !w-2 !h-2"
                              contentClassName="!mb-6"
                            >
                              <p
                                className="text-[14px] truncate"
                                style={{
                                  maxWidth: "50px",
                                  display: "inline-block",
                                  overflow: "hidden",
                                  whiteSpace: "nowrap",
                                  textOverflow: "ellipsis",
                                }}
                              >
                                {char?.character}
                              </p>
                            </Tooltip>
                          ) : (
                            <p
                              className="text-[14px] truncate"
                              style={{
                                maxWidth: "50px",
                                display: "inline-block",
                                overflow: "hidden",
                                whiteSpace: "nowrap",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {char?.character}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="flex justify-between">
                <div></div>
                <Button
                  className="btn btn-primary px-3 py-[10px] rounded-lg"
                  onClick={() => setIsAddSceneModalOpen(true)}
                >
                  <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
                  Add Scene
                </Button>
                <Button
                  className="btn btn-primary px-3 py-[10px] rounded-lg"
                  onClick={toggleAllSections}
                >
                  {areAllSectionsOpen ? "Close All" : "Show All"}
                </Button>
              </div>

              <div className="flex justify-center mb-4"></div>

              {/* List Frame */}

              <div className=" mt-[10px] mb-[10px]">
                {listFrame?.length > 0 &&
                  listFrame?.map((item, index) => {
                    const isOpen = openSections[index] || false;

                    return (
                      <ConfigurationSection2
                        key={item.order}
                        title={`Scene ${index + 1}: ${item.title}`}
                        isButtonUpdate={false}
                        onEditIconClick={() => openEditSceneModal(index, item.title)}
                        contentProps={{
                          className: "bg-none",
                        }}
                        isLoading={loading}
                        onToggle={() => handleToggleSection(index)}
                        isOpen={isOpen}
                        isBulkExpand={areAllSectionsOpen}
                      >
                        <SceneFrameAll
                          index={index}
                          item={item}
                          onChange={handleChangeFrame}
                          onSave={handleSaveScene}
                          fetchListFrame={fetchListFrame}
                          onSaveForDelete={handleOpenConfirmApply}
                          sceneId={item.id}
                          isCollapseOpen={isOpen}
                          listFrame={listFrame}
                        />
                        <div className="flex justify-center gap-[10px] mb-[50px]">
                          <Button
                            className="btn btn-primary btn-md w-[124px]"
                            onClick={() => {
                              setSelectedSceneIndex(index);
                              setIsAddSceneDetailModalOpen(true);
                              setIsFirstCut(true);
                            }}
                          >
                            <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
                            Add Scene
                          </Button>
                          <Button
                            className="btn btn-primary btn-md w-[124px]"
                            onClick={() => {
                              setIsAddCutModalOpen(true);
                              setSelectedOrderOfCut(item.id);
                              setAddCutOfScene(item.id);
                            }}
                          >
                            <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
                            Add Cut
                          </Button>
                        </div>

                        <div ref={scrollRef}>
                          {listCut
                            ?.filter((cut) => cut.aiWebtoonSceneChapterId === item.id)
                            .map((itemCut, indexCut) => {
                              return (
                                <div
                                  key={indexCut}
                                  ref={(instance) =>
                                    (indexCutRef.current[itemCut.order] = instance)
                                  }
                                  id={`cut-${itemCut.id}-${itemCut.aiWebtoonSceneChapterId}`}
                                >
                                  {itemCut.type === EAiCutChapter3Type.NORMAL ? (
                                    <SceneFrameItem3
                                      id={`cut-${itemCut.id}-${itemCut.aiWebtoonSceneChapterId}`}
                                      index={indexCut}
                                      item={itemCut}
                                      listCharacter={listCharacter}
                                      onChange={handleChangeCut}
                                      onSave={handleSaveOneCut}
                                      onGen={handleGenerateCutNormal}
                                      fetchListFrame={fetchListFrame}
                                      onDelete={handleDeleteCut}
                                      onStopGenerate={handleStopGenerateCut}
                                      stoppingIndices={stoppingIndices}
                                      uploadedEffectsRef={uploadedEffectsRef}
                                      fontSettings={fontSettings}
                                      chapterId={data?.id}
                                      isCollapseOpen={isOpen}
                                      useCharacter={useCharacter}
                                      allCharactersCombined={allCharactersCombined}
                                      characterFlux={allCharactersFlux}
                                      aiWebtoonStory={data?.aiWebtoonStory}
                                      configBorderDefault={configBorderDefault}
                                    />
                                  ) : (
                                    <SceneFrameInpaint
                                      id={`cut-${itemCut.id}-${itemCut.aiWebtoonSceneChapterId}`}
                                      itemCut={itemCut}
                                      itemScene={item}
                                      useCharacter={useCharacter}
                                      isCollapseOpen={isOpen}
                                      index={indexCut}
                                      listCharacter={listCharacter}
                                      onChange={handleChangeCut}
                                      fetchListFrame={fetchListFrame}
                                      uploadedEffectsRef={uploadedEffectsRef}
                                      chapterId={data?.id}
                                      onDelete={handleDeleteCut}
                                      fontSettings={fontSettings}
                                      onStopInpaint={handleStopInpaintImages}
                                      aiWebtoonStory={data?.aiWebtoonStory}
                                      configBorderDefault={configBorderDefault}
                                    />
                                  )}
                                  <div className="flex justify-center gap-[10px] mb-[50px]">
                                    <Button
                                      className="btn btn-primary btn-md w-[124px]"
                                      onClick={() => {
                                        setSelectedSceneIndex(index);
                                        setSelectedCutIndex(indexCut);
                                        setIsAddSceneDetailModalOpen(true);
                                        setIsFirstCut(false);
                                      }}
                                    >
                                      <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
                                      Add Scene
                                    </Button>
                                    <Button
                                      className="btn btn-primary btn-md w-[124px]"
                                      onClick={() => {
                                        setIsAddCutDetailModalOpen(true);
                                        setSelectedOrderOfCut(item.id);
                                        setCutIndexAdd(itemCut.order);
                                        setAddCutOfScene(item.id);
                                      }}
                                    >
                                      <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
                                      Add Cut
                                    </Button>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </ConfigurationSection2>
                    );
                  })}
              </div>
            </>
          )}
          {listCut && listFrame && (
            <ModalPreview3
              isOpen={isOpenPreview}
              useCharacter={useCharacter}
              listFrame={listCut}
              color={data?.bgColor || "#FFFFFF"}
              data={data}
              onClose={() => setIsOpenPreview(false)}
              setIsOpenSetColor={setIsOpenSetColor}
            />
          )}
          <ModalSetColor
            isOpen={isOpenSetColor}
            color={bgColor}
            onClose={() => setIsOpenSetColor(false)}
            onConfirm={handleSetBackground}
          />
          <AddSceneModal
            isOpen={isAddSceneModalOpen}
            onClose={() => setIsAddSceneModalOpen(false)}
            onSave={(sceneName) => handleAddScene(listFrame?.length, sceneName)}
          />
          <AddSceneDetailModal
            isOpen={isAddSceneDetailModalOpen}
            onClose={() => setIsAddSceneDetailModalOpen(false)}
            onSave={(sceneName) =>
              handleAddSceneBetweenCut(
                Number(selectedSceneIndex),
                sceneName,
                Number(selectedCutIndex)
              )
            }
          />
          <EditTitleScene
            isOpen={isEditSceneModalOpen}
            onClose={() => setIsEditSceneModalOpen(false)}
            onSave={(newTitle) => {
              if (selectedSceneIndex !== null) {
                const sceneItem = listFrame[selectedSceneIndex];
                handleSaveSceneTitle(selectedSceneIndex, sceneItem, newTitle);
              }
            }}
            currentTitle={currentSceneTitle}
          />
          <AddCutDetailModal
            isOpen={isAddCutDetailModalOpen}
            onClose={() => setIsAddCutDetailModalOpen(false)}
            handleAddCut={handleAddCutDetail}
            sceneId={Number(selectedOrderOfCut)}
            fetchListFrame={fetchListFrame}
            order={cutIndexAdd}
            scrollRef={scrollRef}
          />
          <AddCutModal
            isOpen={isAddCutModalOpen}
            onClose={() => setIsAddCutModalOpen(false)}
            handleAddCut={handleAddCut}
            sceneId={Number(selectedOrderOfCut)}
            fetchListFrame={fetchListFrame}
            order={lastCutOrder}
            scrollRef={scrollRef}
          />
          <SceneOnly3 useCharacter={useCharacter} />
          <DownloadSceneEdited3 />
          <PreviewSceneEditedOnly color={bgColor} />
          <PreviewScene useCharacter={useCharacter} color={bgColor} />
          <PreviewSceneWithoutItem color={bgColor} />
          <GenGPUModal
            isOpen={isGenGPUModalOpen}
            selectedGpu={undefined}
            onClose={() => setIsGenGPUModalOpen(false)}
            onConfirm={async (gpuType: string) => {
              await handleGenerateAllCutNormal(gpuType as EGpuType);
              setIsGenGPUModalOpen(false);
            }}
          />
        </div>
      </div>
    </DefaultLayout>
  );
};

export default AIImagePage3;
