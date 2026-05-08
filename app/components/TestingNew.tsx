import axios from "axios";
import classNames from "classnames";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Character } from "../API/CharacterService.type";
import { TestingService } from "../API/Testing";
import { EAiWebtoonCharacterTestedType, EAiWebtoonCharacterType } from "../API/Testing.type";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../hooks/common";
import { Button } from "./bases/Button";
import SelectBox, { TOption } from "./bases/SelectBox";
import PageHeaderWithoutState from "./commons/PageHeaderWithoutState";
import ConfigurationIcon from "./icons/ConfigurationIcon";
import LoadingIcon from "./icons/LoadingIcon";
import ResizeIcon from "./icons/ResizeIcon";

const DEFAULT_CHARACTER_ID = -99;

const DEFAULT_COUNT_RESULT = 10;

const DEFAULT_PROMPT = "Girl with red hair, pink eyes| white shirt, denim skirt| happy| standing";

const TestingNew = ({ type = EAiWebtoonCharacterType.SDXL }: { type: EAiWebtoonCharacterType }) => {
  const router = useRouter();

  const dispatch = useAppDispatch();
  const { testId } = router.query;

  const [selectCharacter1, setSelectCharacter1] = useState<Character | undefined>();
  const [selectCharacter2, setSelectCharacter2] = useState<Character | undefined>();
  const [prompt, setPrompt] = useState<string>("");
  const [background, setBackground] = useState<string>("");
  const [prompts, setPrompts] = useState<string[]>([]);
  const [promptCharacter1, setPromptCharacter1] = useState<string>(DEFAULT_PROMPT);
  const [promptCharacter2, setPromptCharacter2] = useState<string>(DEFAULT_PROMPT);
  const [loading, setLoading] = useState<boolean>(false);
  const [characterOptions, setCharacterOptions] = useState<TOption[]>([]);
  const [imageResult, setImageResult] = useState<string[]>([]);
  const [isLoadingSample, setIsLoadingSample] = useState<boolean>(false);
  //
  const [numberOfImages, setNumberOfImages] = useState<string | number>(4);
  const [loadingPromptIndex, setLoadingPromptIndex] = useState<number | null>(null);
  const [isClickedCharacter1, setIsClickedCharacter1] = useState(false);
  const [isClickedCharacter2, setIsClickedCharacter2] = useState(false);

  // Add new state for validation error
  const [characterError, setCharacterError] = useState<string>("");

  const fetchAllCharacters = useCallback(async () => {
    try {
      setLoading(true);
      const res = await TestingService.allCharacterTrainedByType(type);
      const data = res.data.data;
      const options: TOption[] = data
        .map((char: Character) => ({
          label: `${char.name} (${char.gender === "female" ? "F" : "M"}: ${char.countImage})`,
          value: char.id,
          gender: char.gender, // Include gender in character options
        }))
        .sort((a, b) => a.label.localeCompare(b.label));

      setCharacterOptions(options);

      if (testId) {
        const characterById = options.find((option) => option.value === Number(testId));
        if (characterById) {
          setSelectCharacter1({
            id: Number(characterById.value),
            name: characterById.label,
            gender: characterById.gender,
          });
        }
      }
    } catch (error: any) {
      console.error("Error fetching character list:", error);
    } finally {
      setLoading(false);
    }
  }, [testId, type]);

  const handleGenderChange = (value: string | number) => {
    const selectedChar = characterOptions.find((option) => option.value === Number(value));

    if (selectedChar) {
      setSelectCharacter1({
        id: Number(selectedChar.value),
        name: selectedChar.label,
        gender: selectedChar.gender,
      });

      // Only check if both characters are selected and neither is DEFAULT_CHARACTER_ID
      if (
        selectCharacter2 &&
        selectedChar.value !== DEFAULT_CHARACTER_ID &&
        selectCharacter2.id !== DEFAULT_CHARACTER_ID &&
        selectedChar.value === selectCharacter2.id
      ) {
        setCharacterError("Please select two different characters");
      } else {
        setCharacterError("");
      }
    }
  };
  const handleGenderChange2 = (value: string | number) => {
    const selectedChar = characterOptions.find((option) => option.value === Number(value));

    if (selectedChar) {
      setSelectCharacter2({
        id: Number(selectedChar.value),
        name: selectedChar.label,
        gender: selectedChar.gender,
      });

      // Only check if both characters are selected and neither is DEFAULT_CHARACTER_ID
      if (
        selectCharacter1 &&
        selectedChar.value !== DEFAULT_CHARACTER_ID &&
        selectCharacter1.id !== DEFAULT_CHARACTER_ID &&
        selectedChar.value === selectCharacter1.id
      ) {
        setCharacterError("Please select two different characters");
      } else {
        setCharacterError("");
      }
    }
  };

  // #region Generate sample prompts
  const handleGenerateSamplePrompts = async () => {
    if (!selectCharacter1 && !selectCharacter2) return;

    try {
      setIsLoadingSample(true);
      if (selectCharacter1 && selectCharacter1.id !== DEFAULT_CHARACTER_ID) {
        const response1 = await TestingService.getSamplePromptsByCharacter(
          selectCharacter1.id,
          DEFAULT_COUNT_RESULT
        );
        setPrompts(response1.data);
      }
      if (selectCharacter2 && selectCharacter2.id !== DEFAULT_CHARACTER_ID) {
        const response2 = await TestingService.getSamplePromptsByCharacter(
          selectCharacter2.id,
          DEFAULT_COUNT_RESULT
        );
        setPrompts((prevPrompts) => [...prevPrompts, ...response2.data]);
      }
    } catch (error) {
      console.error("Failed to fetch prompts:", error);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "Failed to generate prompts",
          type: "danger",
        })
      );
    } finally {
      setIsLoadingSample(false);
    }
  };
  const handleSelectPrompt = (selectedPrompt: string) => {
    setPrompt(selectedPrompt); // Set clicked prompt into the input field
  };
  const handleRemovePrompt = async (index: number) => {
    try {
      setLoadingPromptIndex(index);

      if (selectCharacter1 || selectCharacter2) {
        const characterId = selectCharacter1?.id || selectCharacter2?.id;

        const response = await TestingService.getSamplePromptsByCharacter(Number(characterId), 1);

        const availablePrompts = response.data.filter((prompt) => !prompts.includes(prompt));

        setPrompts((prevPrompts) => {
          const newPrompts = [...prevPrompts];
          if (availablePrompts.length > 0) {
            newPrompts[index] = availablePrompts[0];
          }
          return newPrompts;
        });
      }
    } catch (error) {
      console.error("Failed to fetch new prompts:", error);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "Failed to fetch new prompts",
          type: "danger",
        })
      );
    } finally {
      setLoadingPromptIndex(null);
    }
  };

  const handleGenTesting = async () => {
    if (!selectCharacter1?.id) return;

    const hasChapter2 = selectCharacter2?.id !== DEFAULT_CHARACTER_ID && selectCharacter2?.id;

    const data = hasChapter2
      ? {
          id1: selectCharacter1.id,
          id2: selectCharacter2?.id,
          bg: type === EAiWebtoonCharacterType.SDXL ? background : undefined,
          prompt,
          promptCharacter1,
          promptCharacter2,
          type: EAiWebtoonCharacterTestedType.TWO,
        }
      : {
          id1: selectCharacter1.id,
          prompt,
          type: EAiWebtoonCharacterTestedType.ONE,
        };

    try {
      setLoading(true);

      setImageResult([]);

      const result = await TestingService.genTesting({
        ...data,
        numberOfImages: Number(numberOfImages),
      });

      let hasToastDisplayed = false;

      const pollInterval = setInterval(async () => {
        try {
          const resImg = await TestingService.receiveTesting({ uuid: result.data.uuid });

          if (resImg?.data) {
            setImageResult((prevImages) => {
              const newImages = (resImg.data ?? []).filter((img) => !prevImages.includes(img));
              const updatedImages = [...prevImages, ...newImages];

              return updatedImages.slice(0, Number(numberOfImages));
            });

            if (resImg.data.length >= Number(numberOfImages) && !hasToastDisplayed) {
              clearInterval(pollInterval);
              hasToastDisplayed = true;
              dispatch(
                toastMessageActions.addToastMessage({
                  title: "Successfully",
                  description: "Generate successfully",
                  type: "success",
                })
              );
              setLoading(false); // Set loading to false once images are fully generated
            }
          }
        } catch (error) {
          console.error("Error polling for results:", error);
        }
      }, 2_000);

      setTimeout(() => {
        clearInterval(pollInterval);
        if (loading) {
          setLoading(false);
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
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!selectCharacter1?.id) return;

    const has2Chapter = selectCharacter2?.id !== DEFAULT_CHARACTER_ID && selectCharacter2?.id;

    const data = has2Chapter
      ? {
          id1: selectCharacter1.id,
          id2: selectCharacter2?.id,
          bg: type === EAiWebtoonCharacterType.SDXL ? background : undefined,
          prompt,
          promptCharacter1,
          promptCharacter2,
          images: imageResult,
          type: EAiWebtoonCharacterTestedType.TWO,
        }
      : {
          id1: selectCharacter1.id,
          prompt,
          images: imageResult,
          type: EAiWebtoonCharacterTestedType.ONE,
        };

    try {
      setLoading(true);
      const res = await TestingService.saveTesting(data);

      if (res) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Saved",
            description: "Saved successfully",
            type: "success",
          })
        );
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
            description: "Save failed",
            type: "danger",
          })
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setPrompt("");
    setPrompts([]);
    setImageResult([]);
    setSelectCharacter1(undefined);
    setSelectCharacter2(undefined);
    setCharacterError("");
    setLoadingPromptIndex(null);
    setIsLoadingSample(false);
  };

  useEffect(() => {
    fetchAllCharacters();
  }, [fetchAllCharacters]);

  const twoCharacter =
    selectCharacter1?.id !== DEFAULT_CHARACTER_ID &&
    selectCharacter1?.id !== undefined &&
    selectCharacter2?.id !== DEFAULT_CHARACTER_ID &&
    selectCharacter2?.id !== undefined;

  const handleTabChange = (tab: string) => {
    const currentPath = router.asPath;
    const isTrainingSDXL = currentPath.includes("/ai-management/training-sdxl");

    if (isTrainingSDXL) {
      router.push(`/ai-management/training-sdxl/${tab}`);
    } else {
      router.push(`/ai-management/training-flux/${tab}`);
    }
  };

  const handleTabChangeTest = (tab: string) => {
    const currentPath = router.asPath;
    const isTrainingSDXL = currentPath.includes("/ai-management/training-sdxl/testing");

    if (isTrainingSDXL) {
      router.push(`/ai-management/training-sdxl/testing/${tab}`);
    } else {
      router.push(`/ai-management/training-flux/testing/${tab}`);
    }
  };

  const isDisabledGenerate =
    loading ||
    !selectCharacter1?.id ||
    selectCharacter1.id === DEFAULT_CHARACTER_ID ||
    selectCharacter1.id === selectCharacter2?.id ||
    (!selectCharacter2 && !prompt) ||
    (selectCharacter2 && (!prompt || !promptCharacter1 || !promptCharacter2));

  useEffect(() => {
    fetchAllCharacters();

    if (twoCharacter) {
      setPrompt("");
    }
  }, [fetchAllCharacters, twoCharacter]);

  return (
    <>
      <PageHeaderWithoutState
        tab={"testing"}
        onSetTab={handleTabChange}
        tabOptions={[
          { label: "Training", value: "" },
          { label: "Training Statistics", value: "statistics" },
          { label: "Testing", value: "testing" },
        ]}
        additionalClass="mt-0"
        pageTitle={
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
            Admin {">"} AI Webtoon {">"} Testing
          </div>
        }
      />

      <PageHeaderWithoutState
        tab={""}
        onSetTab={handleTabChangeTest}
        tabOptions={[
          { label: "Tested", value: "tested" },
          { label: "New", value: "" },
        ]}
        additionalClass="mt-0"
        pageTitle=""
      />
      <div className="h-full pb-7 px-9">
        <p className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
          1. Generate
        </p>
        <div className="border rounded-lg p-[10px]">
          <div className="flex justify-between items-center">
            <label className="block text-[16px] font-bold mb-[11px]">Choose Character</label>
            <div className="flex gap-[10px]">
              <Button
                className="btn btn-md btn-secondary w-[100px]"
                onClick={handleClear}
                disabled={!selectCharacter1 && !selectCharacter2 && !prompt} // Disable when prompt is empty
              >
                Clear
              </Button>
              <Button
                className="btn btn-primary btn-md w-[100px] gap-[5px]"
                onClick={handleGenTesting}
                disabled={isDisabledGenerate}
              >
                {loading && (
                  <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
                    <LoadingIcon className="fill-icon-disabled animate-spin" />
                  </div>
                )}
                Generate
              </Button>
            </div>
          </div>
          <div>
            <div className="flex gap-[10px] items-center">
              <SelectBox
                options={characterOptions}
                defaultValue={selectCharacter1?.id}
                onChange={handleGenderChange}
                customClassName="w-[270px] !border-[1px] !border-[#D9D9D9]"
                placeholder="Select Character"
                customLabel="overflow-hidden whitespace-nowrap  text-ellipsis"
              />
              <SelectBox
                disabled={!selectCharacter1?.id || selectCharacter1.id === DEFAULT_CHARACTER_ID}
                options={characterOptions}
                defaultValue={selectCharacter2?.id}
                onChange={handleGenderChange2}
                customClassName="w-[270px] !border-[1px] !border-[#D9D9D9]"
                placeholder="Select Character"
                customLabel="overflow-hidden whitespace-nowrap  text-ellipsis"
              />
              <label>Number of images</label>
              <div className="w-[56px]">
                <input
                  type="number"
                  value={numberOfImages}
                  onChange={(e) => setNumberOfImages(e.target.value ?? "")}
                  className="input-md input-border !border-[1px] mr-[25px] h-10 text-left rounded-xl w-full font-input outline-none text-[#171717]/90"
                />
              </div>
            </div>
            {characterError && <div className="text-red-500 mt-2 text-sm">{characterError}</div>}
            {type === EAiWebtoonCharacterType.SDXL &&
              twoCharacter &&
              selectCharacter1.id !== selectCharacter2.id && (
                <>
                  <label className="block text-[16px] font-bold mt-[10px]">Background</label>
                  <textarea
                    rows={5}
                    value={background}
                    onChange={(e) => setBackground(e.target.value)}
                    placeholder="Write what to generate"
                    className="p-3 border rounded-md w-full mb-4 mt-[10px] border-[#D9D9D9]"
                  />
                </>
              )}
            {twoCharacter && selectCharacter1.id !== selectCharacter2.id && (
              <label className="block text-[16px] font-bold mt-[10px]">General</label>
            )}

            <textarea
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Write what to generate"
              className="p-3 border rounded-md w-full mb-4 mt-[10px] border-[#D9D9D9]"
            />
            {!twoCharacter && (
              <>
                <Button
                  className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] mt-[10px] gap-[5px]"
                  onClick={handleGenerateSamplePrompts}
                  disabled={
                    ((!selectCharacter1 || selectCharacter1.id === DEFAULT_CHARACTER_ID) &&
                      (!selectCharacter2 || selectCharacter2.id === DEFAULT_CHARACTER_ID)) ||
                    isLoadingSample
                  }
                >
                  {isLoadingSample && (
                    <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
                      <LoadingIcon className="fill-icon-disabled animate-spin" />
                    </div>
                  )}
                  <ConfigurationIcon />
                  <div className="text-sm">Generate sample prompts</div>
                </Button>

                <div className="mt-6">
                  <div className="flex flex-wrap gap-2">
                    {prompts.map((prompt, index) => (
                      <div
                        key={index}
                        className="flex items-center border text-black rounded-xl px-3 py-1 text-sm  cursor-pointer relative"
                        onClick={() => handleSelectPrompt(prompt)}
                      >
                        {prompt}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemovePrompt(index);
                          }}
                          className="ml-2 text-gray-500 hover:text-red-600"
                        >
                          ✕
                        </button>
                        {loadingPromptIndex === index && (
                          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-50">
                            <div className="w-[20px] h-[20px] animate-spin">
                              <LoadingIcon />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
            {twoCharacter && selectCharacter1.id !== selectCharacter2.id && (
              <>
                <label className="block text-[16px] font-bold mt-[5px]">
                  {selectCharacter1?.name}
                </label>
                <textarea
                  rows={5}
                  value={promptCharacter1}
                  onChange={(e) => setPromptCharacter1(e.target.value)}
                  placeholder="Write what to generate"
                  className={classNames(
                    "p-3 border rounded-md w-full mb-4 mt-[10px] border-[#D9D9D9]",
                    isClickedCharacter1 ? "text-black" : "text-gray-400"
                  )}
                  onFocus={() => {
                    setIsClickedCharacter1(true);
                  }}
                />
                <label className="block text-[16px] font-bold mt-[5px]">
                  {selectCharacter2?.name}
                </label>
                <textarea
                  rows={5}
                  value={promptCharacter2}
                  onChange={(e) => setPromptCharacter2(e.target.value)}
                  placeholder="Write what to generate"
                  className={classNames(
                    "p-3 border rounded-md w-full mb-4 mt-[10px] border-[#D9D9D9]",
                    isClickedCharacter2 ? "text-black" : "text-gray-400"
                  )}
                  onFocus={() => {
                    setIsClickedCharacter2(true);
                  }}
                />
              </>
            )}
          </div>
        </div>
        <p className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
          2. Result
        </p>
        <div className="ml-[30px] flex flex-wrap gap-[16px] relative">
          {imageResult.map((itemImg, index) => (
            <div className="mt-4" key={index}>
              <div
                className="relative w-[170px] cursor-pointer group"
                onClick={() => {
                  if (itemImg)
                    dispatch(
                      modalSliceActions.addToQueue({
                        type: "popup/preview-image-modal",
                        propsState: itemImg,
                      })
                    );
                }}
              >
                <img src={itemImg} alt={itemImg} width="170px" height="168px" />
                <div className="absolute top-2 right-2 flex flex-row gap-1">
                  <div className="rounded-full p-1 bg-white  opacity-0 group-hover:opacity-100 transition-opacity">
                    <ResizeIcon />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-center mt-[30px] gap-[20px]">
          <Button
            className="btn btn-primary btn-md w-[100px] gap-[5px]"
            onClick={handleSave}
            disabled={!prompt || loading || !imageResult.length}
          >
            {loading && (
              <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
                <LoadingIcon className="fill-icon-disabled animate-spin" />
              </div>
            )}
            Save
          </Button>
          <Button
            className="btn btn-primary btn-md gap-[5px]"
            onClick={handleGenTesting}
            disabled={isDisabledGenerate}
          >
            {loading && (
              <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
                <LoadingIcon className="fill-icon-disabled animate-spin" />
              </div>
            )}
            Re-generate All
          </Button>
        </div>
      </div>
    </>
  );
};

export default TestingNew;
