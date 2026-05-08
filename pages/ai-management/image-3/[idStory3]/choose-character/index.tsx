import { AiImage3Service } from "@/app/API/AIGenImage3";
import { CharacterImages3, IResChapter3, IResListImage3 } from "@/app/API/AIGenImage3.type";
import { Character } from "@/app/API/CharacterService.type";
import { TestingService } from "@/app/API/Testing";
import { EAiWebtoonCharacterType } from "@/app/API/Testing.type";
import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import Tooltip from "@/app/components/bases/Tooltip";
import Table, { IColumn } from "@/app/components/commons/Table";
import CloseIcon from "@/app/components/icons/CloseIcon";
import EditSumIcon from "@/app/components/icons/EditSumIcon";
import PlusIconWhite from "@/app/components/icons/PlusIconWhite";
import RandomIcon from "@/app/components/icons/RandomIcon";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import AddCharacterModal from "@/app/components/modals/AddCharacterModal";
import EditCharacterModal from "@/app/components/modals/EditCharacterModal";
import ModalChooseCharacter3 from "@/app/components/modals/ModalChooseCharacter3";
import { modalSliceActions } from "@/app/features/modal/modal";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import axios from "axios";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";

const MODEL_OPTIONS = [
  { label: "All", value: "All" },
  { label: "SDXL", value: "sdxl" },
  { label: "Flux", value: "flux" },
] as const;

const ChooseCharacterPage3 = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { idStory3 } = router.query;

  const [loading, setLoading] = useState<boolean>(false);
  const [dataStory, setDataStory] = useState<IResListImage3 | null>(null);
  const [chapterDetails, setChapterDetails] = useState<IResChapter3[]>([]);

  const [addedCharacters, setAddedCharacters] = useState<CharacterImages3[]>([]);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [allCharactersFlux, setAllCharactersFlux] = useState<Character[]>([]);
  const [allCharactersSDXL, setAllCharactersSDXL] = useState<Character[]>([]);

  const [defaultSelectedCharacter, setDefaultSelectedCharacter] = useState<Character>();
  const [currentEditingIndex, setCurrentEditingIndex] = useState<number | null>(null);
  const [availableCharacters, setAvailableCharacters] = useState<Character[]>([]);

  const [isModalAddOpen, setIsModalAddOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<{
    name: string;
    gender: string;
    index: number;
  } | null>(null);

  const [modelFilter, setModelFilter] = useState<string>("All");

  const columns: IColumn<IResChapter3>[] = [
    {
      title: "Chapter",
      dataIndex: "chapter",
      render: (text) => {
        const formattedChapter = Number(text).toString().padStart(2, "0");
        return <p className="font-primary">{formattedChapter}</p>;
      },
      customHeaderTable: "w-[50px]",
    },
    {
      title: "Chapter Name",
      dataIndex: "title",
      sortable: false,
      render: (_text, item) => {
        return <p className="font-normal">{item?.title}</p>;
      },
      width: "50%",
    },

    {
      title: "Character",
      dataIndex: "characters",
      render: (text, item) => {
        if (!item?.characters || item.characters.length === 0) {
          return <p className="font-normal">-</p>;
        }
        return (
          <div className="flex flex-wrap gap-[5px]">
            {item?.characters.map((character: CharacterImages3, index: number) => (
              <div key={index} className="flex items-center space-x-2 font-normal">
                {character.character}
                {index < item.characters.length - 1 ? ", " : ""}
              </div>
            ))}
          </div>
        );
      },
      width: "50%",
    },
  ];

  const fetchDataStory = useCallback(async (id: number) => {
    try {
      const response = await AiImage3Service.getStoryById3(id);
      setDataStory(response.data.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchChapter = async (id: number) => {
    if (!id) return;
    try {
      const response = await AiImage3Service.getChapter3(id); // Call the API
      setChapterDetails(response.data.data);
    } catch (error) {
      console.error(error);
    }
  };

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

  const closeModal = () => {
    setIsModalOpen(false);
  };
  const openModal = (character: CharacterImages3, name: string, index: number) => {
    console.log(index, "index");
    // Combine characters from both SDXL and Flux
    const allCharacters = [...allCharactersSDXL, ...allCharactersFlux];

    // Find character details and filter by gender
    const characterDetails = allCharacters.find((c) => c.id === Number(character.characterId));
    const characterGender = characterDetails?.gender;
    const filteredCharacters = allCharacters.filter((c) => c.gender === characterGender);

    // Determine the default selected character
    const selectedCharacterFromImg = character.img
      ? allCharacters.find((c) => c.avatar === character.img)
      : characterDetails;

    setCurrentEditingIndex(index);
    setIsModalOpen(true);
    setAvailableCharacters(filteredCharacters);
    setDefaultSelectedCharacter(selectedCharacterFromImg || characterDetails);
  };

  const handleSelectCharacter = (newCharacter: Character, index: number) => {
    if (!dataStory) return;

    // Check for duplicate characterId in both existing and added characters
    const existingCharacters = [...(dataStory?.characters || []), ...addedCharacters];
    const isDuplicateId = existingCharacters.some(
      (char, idx) =>
        idx !== index && // Exclude the current character being edited
        char.characterId === String(newCharacter.id)
    );

    if (isDuplicateId) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "Character is already chosen.",
          type: "danger",
        })
      );
      setIsModalOpen(false);
      setCurrentEditingIndex(null);
      return;
    }

    if (index >= (dataStory?.characters?.length || 0)) {
      // Update avatar for character in addedCharacters (new character)
      const updatedAddedCharacters = [...addedCharacters];
      updatedAddedCharacters[index - (dataStory?.characters?.length || 0)] = {
        ...updatedAddedCharacters[index - (dataStory?.characters?.length || 0)],
        characterId: String(newCharacter.id),
        img: newCharacter.avatar,
        type: newCharacter.type,
      };
      setAddedCharacters(updatedAddedCharacters);
    } else {
      //If it is a character in dataStory, update its avatar
      const updatedCharacters = [...dataStory.characters];
      updatedCharacters[index] = {
        ...updatedCharacters[index],
        characterId: String(newCharacter.id),
        img: newCharacter.avatar,
        type: newCharacter.type,
      };
      setDataStory({ ...dataStory, characters: updatedCharacters });
    }

    setIsModalOpen(false);
    setCurrentEditingIndex(null);
  };

  // New function to apply character changes
  const applyCharacterChanges = useCallback(async () => {
    if (!idStory3 || !dataStory) return;

    const combinedCharacters = [...(dataStory?.characters || []), ...addedCharacters];

    const data = combinedCharacters.map((char) => ({
      characterId: String(char.characterId),
      character: char.character,
      gender: char.gender,
      uuid: char.uuid || "",
      type: char.type || "",
    }));

    try {
      const res = await AiImage3Service.chooseCharacter3(Number(idStory3), { data });

      if (res) {
        await fetchDataStory(Number(idStory3));
        setAddedCharacters([]);
        router.push(`/ai-management/image-3/${idStory3}`);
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
      }
      console.error("Failed to apply character changes:", error);
    }
  }, [idStory3, dataStory, addedCharacters, fetchDataStory, router, dispatch]);

  const handleOpenConfirmApply = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        content:
          "If you re-select characters, all generated images with\npreviously chosen characters will be deleted.\nDo you want to implement this action?",
        onActionHandler: () => applyCharacterChanges(),
        confirmText: "Confirm",
        cancelText: "Cancel",
        customClassnameContent: "!text-[18px]  whitespace-pre-wrap !text-left",
      })
    );
  }, [applyCharacterChanges, dispatch]);

  const handleAddCharacter = async (characterName: string, gender: string) => {
    // Get characters based on selected model type
    const allCharacters = modelFilter === "sdxl" ? allCharactersSDXL : allCharactersFlux;
    if (!allCharacters) return;

    const filteredCharacters = allCharacters.filter((c) => c.gender === gender);

    // Filter out characters that already exist in dataStory or addedCharacters
    const existingCharacterIds = new Set([
      ...(dataStory?.characters || []).map((c) => c.characterId),
      ...addedCharacters.map((c) => c.characterId),
    ]);

    const availableCharacters = filteredCharacters.filter(
      (c) => !existingCharacterIds.has(String(c.id))
    );

    if (availableCharacters.length === 0) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "No available characters to add.",
          type: "danger",
        })
      );
      return;
    }

    const randomCharacter =
      availableCharacters[Math.floor(Math.random() * availableCharacters.length)];

    if (randomCharacter) {
      setIsModalAddOpen(false);
      const newCharacter = {
        characterId: String(randomCharacter.id),
        character: characterName,
        img: randomCharacter.avatar,
        gender: gender,
        type: modelFilter === "sdxl" ? "sdxl" : "flux", // Add type when creating new character
      };

      setAddedCharacters([...addedCharacters, newCharacter]);

      dispatch(
        toastMessageActions.addToastMessage({
          title: "Success",
          description: "Added character successfully!",
          type: "success",
        })
      );
    }
  };

  const handleRemoveCharacter = useCallback(
    async (index: number) => {
      if (!dataStory) return;

      if (index >= (dataStory?.characters || []).length) {
        // Characters are in addedCharacters
        const newAddedCharacters = [...addedCharacters];
        newAddedCharacters.splice(index - (dataStory?.characters?.length || 0), 1);
        setAddedCharacters(newAddedCharacters);

        dispatch(
          toastMessageActions.addToastMessage({
            title: "Removed character successfully",
            description: "",
            type: "success",
          })
        );
      } else {
        // Character is in dataStory
        const characterToRemove = dataStory.characters[index];

        try {
          const res = await AiImage3Service.removeCharacter3(Number(idStory3), {
            characterUuid: characterToRemove.uuid || "",
          });

          if (res) {
            fetchDataStory(Number(idStory3));

            dispatch(
              toastMessageActions.addToastMessage({
                title: "Character removed successfully",
                description: "",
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
                description: "Failed to remove character",
                type: "danger",
              })
            );
          }
          console.error("Failed to remove character:", error);
        }
      }
    },
    [addedCharacters, dataStory, dispatch, fetchDataStory, idStory3]
  );

  const handleOpenConfirmApplyDelete = useCallback(
    (index: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content:
            "This character will be permanently deleted.\nDo you want to implement this action?",
          onActionHandler: () => handleRemoveCharacter(index),
          confirmText: "Confirm",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px] whitespace-pre-wrap !text-left",
        })
      );
    },
    [dispatch, handleRemoveCharacter]
  );
  const handleOpenEditModal = (characterName: string, characterGender: string, index: number) => {
    setEditingCharacter({ name: characterName, gender: characterGender, index });
    setIsEditModalOpen(true);
  };

  const handleSaveEditCharacter = (name: string, gender: string) => {
    if (!editingCharacter) return;

    const { index } = editingCharacter;

    const allCharacters = [...(dataStory?.characters || []), ...addedCharacters];
    const isDuplicateName = allCharacters.some(
      (char, idx) => idx !== index && char.character.toLowerCase() === name.toLowerCase()
    );

    if (isDuplicateName) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "Character name already exists.",
          type: "danger",
        })
      );
      return;
    }

    // Only attempt to update avatar if gender changed
    const shouldUpdateAvatar = gender !== editingCharacter.gender;
    let newAvatar, newCharacterId;

    if (shouldUpdateAvatar) {
      const result = randomAvatar(gender);
      // Only update avatar and characterId if we found an available character
      if (result && result.avatar && result.id) {
        newAvatar = result.avatar;
        newCharacterId = result.id;
      }
    }

    if (index >= (dataStory?.characters?.length || 0)) {
      // edit `addedCharacters`
      const updatedAddedCharacters = [...addedCharacters];
      updatedAddedCharacters[index - (dataStory?.characters?.length || 0)] = {
        ...updatedAddedCharacters[index - (dataStory?.characters?.length || 0)],
        character: name,
        gender,
        // Only update avatar and characterId if we have new ones
        ...(newAvatar &&
          newCharacterId && {
            img: newAvatar,
            characterId: String(newCharacterId),
          }),
      };
      setAddedCharacters(updatedAddedCharacters);
    } else {
      // edit in `dataStory`
      if (dataStory) {
        const updatedCharacters = [...dataStory.characters];
        updatedCharacters[index] = {
          ...updatedCharacters[index],
          character: name,
          gender,
          // Only update avatar and characterId if we have new ones
          ...(newAvatar &&
            newCharacterId && {
              img: newAvatar,
              characterId: String(newCharacterId),
            }),
        };
        setDataStory({ ...dataStory, characters: updatedCharacters });
      }
    }

    setIsEditModalOpen(false);
    setEditingCharacter(null);
  };

  // random avatar gender
  const randomAvatar = (gender: string) => {
    // Get characters based on selected model type
    const allCharacters = modelFilter === "sdxl" ? allCharactersSDXL : allCharactersFlux;

    const existingCharacterIds = new Set([
      ...(dataStory?.characters || []).map((c) => c.characterId),
      ...addedCharacters.map((c) => c.characterId),
    ]);

    const availableCharacters = allCharacters.filter(
      (c) => c.gender === gender && !existingCharacterIds.has(String(c.id))
    );

    if (availableCharacters.length === 0) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "No available characters to add.",
          type: "danger",
        })
      );
      return;
    }

    const randomCharacter =
      availableCharacters[Math.floor(Math.random() * availableCharacters.length)];

    return {
      avatar: randomCharacter?.avatar || "",
      id: randomCharacter?.id || null,
    };
  };

  // Function to handle filter change
  const handleFilterChange = (value: string | number) => {
    setModelFilter(value as string);
  };

  // Filter characters based on the selected model type
  const filteredCharacters = [...(dataStory?.characters || []), ...addedCharacters]
    .map((item, index) => ({ ...item, originalIndex: index }))
    .filter((item) => {
      if (modelFilter === "All") return true; // Show all characters
      //   const allCharactersCombined = [...allCharactersFlux, ...allCharactersSDXL];
      //   const characterDetails = allCharactersCombined.find((c) => c.id === Number(item.characterId));
      //   return characterDetails?.type === modelFilter;
      return item?.type === modelFilter;
    });

  useEffect(() => {
    Promise.all([fetchAllCharactersFlux(), fetchAllCharactersSDXL()]);
  }, [fetchAllCharactersFlux, fetchAllCharactersSDXL]);

  useEffect(() => {
    setLoading(true);
    if (idStory3 === undefined) return;
    Promise.all([fetchDataStory(Number(idStory3)), fetchChapter(Number(idStory3))]).finally(() => {
      setLoading(false);
    });
  }, [fetchDataStory, idStory3]);

  const measureTextWidth = (text: string, font: string): number => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (context) {
      context.font = font;
      return context.measureText(text).width;
    }
    return 0;
  };
  return (
    <DefaultLayout title="Admin List" description="Admin List">
      <div className="h-full pb-7 px-9">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 py-[30px] pb-[10px]">
          Admin {">"} AI Webtoon {">"} Generate Storyboard {">"} {dataStory?.title} {">"} Chapter
          Listing {">"} Choose Character
        </div>

        <div className="mt-[30px]">
          <Table
            loading={loading}
            columns={columns}
            data={chapterDetails}
            displayIndexNumber={false}
            textNoDataSearch="No admin account found for this search"
            isDisplayHeaderCenter={true}
            customDisplayData="flex flex-row items-center justify-center "
            showPagination={false}
            customClassForWrapper="max-h-[300px] overflow-y-auto"
          />
        </div>
        <div className="flex justify-between items-center">
          <div>
            <div className="flex gap-[20px] items-center">
              <div className="text-[22px] font-bold">Choose Characters</div>
              <Button
                className="btn btn-primary px-3 py-[10px] rounded-lg h-[30px]"
                onClick={() => setIsModalAddOpen(true)}
              >
                <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
                <div className="text-sm">Add Character</div>
              </Button>
            </div>

            <p>Number of characters: {filteredCharacters.length}</p>
          </div>
          <div className="flex gap-[20px] justify-end">
            <SelectBox
              options={MODEL_OPTIONS.map((opt) => ({
                label: opt.label,
                value: opt.value,
              }))}
              defaultValue={modelFilter}
              onChange={handleFilterChange}
              customClassName="text-[14px] !w-[150px] !border-[1px]"
            />
          </div>
        </div>

        <div className="flex gap-[50px] mt-[20px] flex-wrap">
          {filteredCharacters.map((item) => {
            const allCharactersCombined = [...allCharactersFlux, ...allCharactersSDXL];
            const characterDetails = allCharactersCombined.find(
              (c) => c.id === Number(item.characterId)
            );
            const textWidth = measureTextWidth(item.character, "14px Arial");

            return (
              <div
                key={`${item.characterId}-${item.originalIndex}`}
                className="text-center relative"
              >
                {item.img || characterDetails?.avatar ? (
                  <img
                    src={item.img || characterDetails?.avatar}
                    alt=""
                    onClick={() => openModal(item, item.character, item.originalIndex)}
                    className="rounded-full w-[164px] h-[172px] cursor-pointer"
                  />
                ) : (
                  <div
                    onClick={() => openModal(item, item.character, item.originalIndex)}
                    className="w-[164px] h-[172px] flex items-center justify-center cursor-pointer"
                  >
                    <RandomIcon />
                  </div>
                )}
                <Button
                  onClick={() => handleOpenConfirmApplyDelete(item.originalIndex)}
                  className="absolute top-0 right-0 text-white rounded-full w-6 h-6 flex items-center justify-center"
                >
                  <CloseIcon className="fill-icon" />
                </Button>

                <div className="flex justify-center mt-[15px] gap-[10px] h-[34px]">
                  <div className="flex justify-center items-center gap-[10px]">
                    <div className="flex justify-center items-center gap-[10px]">
                      {textWidth > 70 ? (
                        <Tooltip
                          message={item.character}
                          className="text-[12px] overflow-visible z-50"
                          suffixClassName=" !w-2 !h-2"
                          contentClassName="!mb-6"
                        >
                          <span
                            className="text-[16px] truncate"
                            style={{
                              maxWidth: "70px",
                              display: "inline-block",
                              overflow: "hidden",
                              whiteSpace: "nowrap",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {item.character}
                          </span>
                        </Tooltip>
                      ) : (
                        <span className="text-[16px] truncate">{item.character}</span>
                      )}

                      <Button
                        onClick={() =>
                          handleOpenEditModal(item.character, item.gender, item.originalIndex)
                        }
                      >
                        <EditSumIcon />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <ModalChooseCharacter3
          isOpen={isModalOpen}
          onClose={closeModal}
          onSelect={handleSelectCharacter}
          characters={availableCharacters}
          chapterId={Number(idStory3)}
          defaultSelectedCharacter={defaultSelectedCharacter}
          indexCharacter={currentEditingIndex ?? 0}
          modelFilter={modelFilter}
        />

        {/* Conditional buttons and content based on current step */}
        <div className="flex justify-center mt-10 gap-[30px]">
          <div className="flex gap-4">
            <Button
              className="btn btn-primary px-3 py-[10px] rounded-lg h-[40px] "
              onClick={() => router.back()}
            >
              Go Back
            </Button>
            <Button
              className="btn btn-primary px-3 py-[10px] rounded-lg h-[40px] "
              onClick={handleOpenConfirmApply}
            >
              Apply Character
            </Button>
          </div>
        </div>

        <AddCharacterModal
          isOpen={isModalAddOpen}
          onClose={() => setIsModalAddOpen(false)}
          onSave={handleAddCharacter}
        />
        <EditCharacterModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleSaveEditCharacter}
          characterName={editingCharacter?.name || ""}
          characterGender={editingCharacter?.gender || ""}
        />
      </div>
    </DefaultLayout>
  );
};

export default ChooseCharacterPage3;
