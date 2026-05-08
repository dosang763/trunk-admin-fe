import axios from "axios";
import BigNumber from "bignumber.js";
import classNames from "classnames";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Character } from "../API/CharacterService.type";
import { TestingService } from "../API/Testing";
import { EAiWebtoonCharacterType } from "../API/Testing.type";
import { MAX_SEED_NUMBER } from "../constants/constant";
import { EAiBaseModelPrepareCharacterGenerateCollectionImages } from "../constants/enumBE";
import { AiCharacterService } from "../features/ai-webtoon/create-character/services/ListPrepareCharacterService";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../hooks/common";
import { resizeTextareaByContent } from "../utils/utils";
import { Button } from "./bases/Button";
import SelectBox, { TOption } from "./bases/SelectBox";
import PageHeaderWithoutState from "./commons/PageHeaderWithoutState";
import LoadingIcon from "./icons/LoadingIcon";
import { IItemImageGenerated } from "../features/ai-webtoon/create-character/types/ListPrepareCharacterTypes";

const ImageSliderModal = dynamic(() => import("./modals/ImageSliderModal"), { ssr: false });
const NewCharacterPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { idCharacter } = router.query;
  const [loading, setLoading] = useState(false);
  const [characterName, setCharacterName] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);

  const [promptCharacter, setPromptCharacter] = useState<string>("");
  const [characterOptions, setCharacterOptions] = useState<TOption[]>([]);
  const [selectCharacter, setSelectCharacter] = useState<Character | undefined>();
  const [numberOfImages, setNumberOfImages] = useState<string | number>(1);
  const [loraStrength, setLoraStrength] = useState<string | number>(1);
  const [selectedModel, setSelectedModel] =
    useState<EAiBaseModelPrepareCharacterGenerateCollectionImages>(
      EAiBaseModelPrepareCharacterGenerateCollectionImages.FLUX
    );
  const [seed, setSeed] = useState<string | null>(null);
  const [imageResult, setImageResult] = useState<IItemImageGenerated[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const modelOptions = [
    { label: "Flux", value: EAiBaseModelPrepareCharacterGenerateCollectionImages.FLUX },
    { label: "Qwen", value: EAiBaseModelPrepareCharacterGenerateCollectionImages.QWEN },
  ];

  const handleTabChange = (tab: string) => {
    router.push(`/ai-management/create-character/${idCharacter}/${tab}`);
  };

  const fetchAllCharacters = useCallback(async () => {
    try {
      setLoading(true);
      const res = await TestingService.allCharacterTrainedByType(EAiWebtoonCharacterType.FLUX);
      const data = res.data.data;
      const characterOptions = data
        .map((char: Character) => ({
          label: `${char.name} (${char.gender === "female" ? "F" : "M"}: ${char.countImage})`,
          value: char.id,
          gender: char.gender,
        }))
        .sort((a, b) => a.label.localeCompare(b.label));

      const options: TOption[] = [{ label: "New Character", value: "" }, ...characterOptions];

      setCharacterOptions(options);
    } catch (error: any) {
      console.error("Error fetching character list:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleGenderChange = (value: string | number) => {
    if (value === null) {
      setSelectCharacter(undefined);
    } else {
      const selectedChar = characterOptions.find((option) => option.value === Number(value));
      if (selectedChar) {
        setSelectCharacter({
          id: Number(selectedChar.value),
          name: selectedChar.label,
          gender: selectedChar.gender,
        });
      }
    }
  };

  const handleSketchInputChange = (e: React.ChangeEvent<HTMLInputElement>, seter: any) => {
    let value = e.target.value;

    if (!/^\d*\.?\d*$/.test(value)) {
      return;
    }

    const parts = value.split(".");
    if (parts[1]?.length > 3) {
      value = `${parts[0]}.${parts[1].slice(0, 3)}`;
    }
    seter(value);
  };

  const handleSketchInputBlur = (geter: any, seter: any) => {
    const numValue = parseFloat(geter);
    if (!isNaN(numValue) && numValue > 1) {
      seter("1");
    } else if (!isNaN(numValue) && numValue < 0.001) {
      seter("0.001");
    }
  };

  const handleGenerate = async () => {
    if (!promptCharacter || !numberOfImages || !loraStrength) return;

    const characterId = selectCharacter?.id || null;

    try {
      setIsGenerating(true);
      setImageResult([]);
      const data = {
        characterId,
        prompt: promptCharacter,
        numberOfImages: Number(numberOfImages),
        loraStrength: Number(loraStrength),
        model: selectedModel,
        seed: seed,
      };
      const result = await AiCharacterService.genCollectionImages(Number(idCharacter), {
        ...data,
        characterId: characterId ?? null,
      });
      let hasToastDisplayed = false;
      const pollInterval = setInterval(async () => {
        try {
          const resImg = await AiCharacterService.getPrepareCharacterGenerated(
            Number(result.data.data.aiWebtoonPrepareCharacterGeneratedId)
          );
          if (resImg?.data.data) {
            setImageResult(resImg.data.data.collectionImages ?? []);
            if (
              resImg.data.data.collectionImages.length >= Number(numberOfImages) &&
              !hasToastDisplayed
            ) {
              clearInterval(pollInterval);
              hasToastDisplayed = true;
              dispatch(
                toastMessageActions.addToastMessage({
                  title: "Successfully",
                  description: "Generate successfully",
                  type: "success",
                })
              );
              setIsGenerating(false);
            }
          }
        } catch (error) {
          console.error("Error polling for results:", error);
        }
      }, 2_000);

      setTimeout(() => {
        clearInterval(pollInterval);
        if (loading) {
          setIsGenerating(false);
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: "Generation timed out",
              type: "danger",
            })
          );
        }
      }, 15 * 60_000);
    } catch (error) {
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
            description: "Generate failed",
            type: "danger",
          })
        );
      }
      setIsGenerating(false);
    }
  };

  const handleClear = () => {
    setImageResult([]);
    setSelectCharacter(undefined);
    setPromptCharacter("");
    setNumberOfImages(1);
    setLoraStrength(1);
    setSeed(null);
    setSelectedModel(EAiBaseModelPrepareCharacterGenerateCollectionImages.FLUX);
    setCharacterOptions((prevOptions) => {
      const newOptions = prevOptions.map((option) => ({
        ...option,
        value: option.label === "New Character" ? "" : option.value,
      }));
      return newOptions;
    });
  };

  const handleImageClick = (index: number) => {
    setCurrentImageIndex(index);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  useEffect(() => {
    fetchAllCharacters();
  }, [fetchAllCharacters]);

  useEffect(() => {
    const fetchCharacterName = async () => {
      if (!idCharacter) return;
      try {
        const res = await AiCharacterService.getCharacterCreatedId(Number(idCharacter));
        setCharacterName(res.data.data.name);
      } catch (error) {
        console.error("Error fetching character name:", error);
        if (
          axios.isAxiosError(error) &&
          error?.response?.data?.message.includes("Prepare character not found")
        ) {
          router.push("/ai-management/create-character");
        }
      }
    };

    fetchCharacterName();
  }, [idCharacter]);

  const handleBack = () => {
    const page = Number(sessionStorage.getItem("recordCharacterId")) || 1;

    if (page > 1) {
      router.push(`/ai-management/create-character?page=${page}`);
    } else {
      router.push("/ai-management/create-character");
    }
  };
  return (
    <>
      <PageHeaderWithoutState
        tab={""}
        onSetTab={handleTabChange}
        onGoBack={handleBack}
        tabOptions={[
          { label: "Details", value: "detail" },
          { label: "Generated", value: "generated" },
          { label: "New", value: "" },
          { label: "Cut", value: "cut" },
          { label: "Edit", value: "edit" },
        ]}
        additionalClass="mt-0"
        pageTitle={
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
            Admin {">"} AI Webtoon {">"} Create Character {">"} Generate {characterName}
          </div>
        }
      />

      <div className="h-full pb-7 px-9">
        <p className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
          1. Generate
        </p>
        <div className="border rounded-lg p-[10px]">
          <div className="flex justify-end gap-[10px]">
            <Button className="btn btn-md btn-secondary w-[100px]" onClick={handleClear}>
              Clear
            </Button>
            <Button
              className="btn btn-primary btn-md min-w-[100px] gap-[5px]"
              onClick={handleGenerate}
              disabled={isGenerating || !promptCharacter || !numberOfImages || !loraStrength}
            >
              {isGenerating && (
                <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
                  <LoadingIcon className="fill-icon-disabled animate-spin w-full h-full" />
                </div>
              )}
              {isGenerating ? "Generating" : "Generate"}
            </Button>
          </div>
          <label className="block text-[16px] font-bold mb-[10px]">Select model</label>
          <SelectBox
            options={modelOptions}
            defaultValue={selectedModel}
            onChange={(value) => {
              setSelectedModel(value as EAiBaseModelPrepareCharacterGenerateCollectionImages);
              if (value === EAiBaseModelPrepareCharacterGenerateCollectionImages.QWEN) {
                setSelectCharacter(undefined);
                setLoraStrength(1);
              }
            }}
            customClassName="w-[270px] !border-[1px] !border-[#D9D9D9] mb-[11px]"
            customLabel="overflow-hidden whitespace-nowrap  text-ellipsis"
          />
          <label className="block text-[16px] font-bold mb-[10px]">
            Choose Character Reference
          </label>
          <SelectBox
            options={characterOptions}
            defaultValue={selectCharacter?.id || ""}
            onChange={handleGenderChange}
            customLabel="overflow-hidden whitespace-nowrap  text-ellipsis"
            disabled={selectedModel === EAiBaseModelPrepareCharacterGenerateCollectionImages.QWEN}
            customClassName={classNames("w-[270px] !border-[1px] !border-[#D9D9D9]", {
              "!bg-gray-100 hover:cursor-default":
                selectedModel === EAiBaseModelPrepareCharacterGenerateCollectionImages.QWEN,
            })}
          />
          <div className="flex items-center mt-[10px] gap-[10px]">
            <label className="font-bold">Lora Strength:</label>
            <div className="w-[56px]">
              <input
                type="text"
                disabled={
                  selectedModel === EAiBaseModelPrepareCharacterGenerateCollectionImages.QWEN
                }
                value={loraStrength}
                onChange={(e) => handleSketchInputChange(e, setLoraStrength)}
                onBlur={() => handleSketchInputBlur(loraStrength, setLoraStrength)}
                className="input-md input-border w-[80px] !border-[1px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90 disabled:bg-gray-100"
              />
            </div>
          </div>
          <div className="flex items-center mt-[10px] gap-[10px]">
            <label className="font-bold">Seed Number:</label>
            <input
              type="text"
              value={seed || ""}
              onChange={(e) => {
                const numericValue = e.target.value.replace(/\D/g, "");
                if (!numericValue) {
                  setSeed(null);
                  return;
                }
                const bigSeed = new BigNumber(numericValue);
                if (
                  !bigSeed.isNaN() &&
                  (bigSeed.isZero() || bigSeed.isGreaterThan(MAX_SEED_NUMBER))
                )
                  return;
                setSeed(bigSeed.toFixed());
              }}
              className="input-md input-border w-[80px] !border-[1px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90"
            />
          </div>

          <div className="flex items-center mt-[10px] gap-[10px]">
            <label className="font-bold">Number of images:</label>
            <div className="w-[56px]">
              <input
                type="number"
                value={numberOfImages}
                onChange={(e) => setNumberOfImages(e.target.value ?? "")}
                className="input-md input-border !border-[1px] mr-[25px] h-10 text-left rounded-xl w-full font-input outline-none text-[#171717]/90 "
              />
            </div>
          </div>

          <label className="block text-[16px] font-bold mt-[10px]">Character prompt</label>

          <textarea
            rows={5}
            value={promptCharacter}
            onChange={(e) => {
              setPromptCharacter(e.target.value), resizeTextareaByContent(e.target);
            }}
            placeholder="Write what to generate"
            className="p-3 border rounded-md w-full  mt-[10px] border-[#D9D9D9] overflow-hidden resize-none"
          />
        </div>
        <p className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
          2. Result
        </p>
        <div className="ml-[30px] flex flex-wrap gap-[16px] relative">
          {imageResult.map((itemImg, index) => (
            <div className="mt-4" key={index}>
              <div
                className="relative w-[251px] cursor-pointer group"
                onClick={() => handleImageClick(index)}
              >
                <img
                  src={itemImg.image}
                  alt={`Generated Image ${index}`}
                  width="251px"
                  height="251px"
                  className="select-none"
                />
              </div>
            </div>
          ))}
        </div>

        <ImageSliderModal
          images={imageResult.map((item) => item.image)}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          startIndex={currentImageIndex}
        />
      </div>
    </>
  );
};

export default NewCharacterPage;
