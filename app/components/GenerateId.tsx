import axios from "axios";
import moment from "moment";
import Image from "next/image";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import {
  EAiBaseModelPrepareCharacterGenerateCollectionImages,
  EAiWebtoonPrepareCharacterGeneratedImageType,
} from "../constants/enumBE";
import { AiCharacterService } from "../features/ai-webtoon/create-character/services/ListPrepareCharacterService";
import {
  IGeneratedPrepare,
  IImageInfo,
} from "../features/ai-webtoon/create-character/types/ListPrepareCharacterTypes";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../hooks/common";
import { Button } from "./bases/Button";
import ConfigurationSection from "./commons/ConfigurationSection";
import PageHeaderWithoutState from "./commons/PageHeaderWithoutState";
import DeleteOutlineIcon from "./icons/DeleteOutlineIcon";
import FolderIcon from "./icons/FolderIcon";
import LoadingIcon from "./icons/LoadingIcon";
import ImageInfoSliderModal from "./modals/ImageInfoSliderModal";

const GeneratedCharacter = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { idCharacter } = router.query;

  const [loading, setLoading] = useState(false);
  const [listGenerated, setListGenerated] = useState<IGeneratedPrepare[]>([]);
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const [characterName, setCharacterName] = useState<string>("");
  const [isDataChanged, setIsDataChanged] = useState(false);
  const [isModalSliderOpen, setIsModalSliderOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentImages, setCurrentImages] = useState<IImageInfo[]>([]);

  const getListGenerated = useCallback(async () => {
    const res = await AiCharacterService.getListGeneratedPrepareCharacter(Number(idCharacter));
    setListGenerated(res.data.data);
  }, [idCharacter]);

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
          error?.response?.data?.message?.includes("Prepare character not found")
        ) {
          router.push("/ai-management/create-character");
        }
      }
    };

    fetchCharacterName();
  }, [idCharacter]);

  useEffect(() => {
    getListGenerated();
  }, [getListGenerated]);

  const handleSaveCharacter = useCallback(async () => {
    try {
      const res = await AiCharacterService.saveDeleteGeneratedPrepareCharacter({ ids: deletedIds });
      if (res) {
        setDeletedIds([]);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Successfully",
            description: "Save successfully",
            type: "success",
          })
        );
      }
      setIsDataChanged(false);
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
            description: "Save failed",
            type: "danger",
          })
        );
      }
    } finally {
      getListGenerated();
    }
  }, [deletedIds]);

  const handleDeleteImage = (
    imageType: EAiWebtoonPrepareCharacterGeneratedImageType,
    imageUrl: string,
    itemId: number,
    itemDeleteId: number
  ) => {
    setListGenerated((prevList) =>
      prevList.map((item) => {
        if (item.id !== itemId) return item;

        switch (imageType) {
          case EAiWebtoonPrepareCharacterGeneratedImageType.COLLECTION:
            return {
              ...item,
              collectionImages: item.collectionImages.filter((img) => img.id !== itemDeleteId),
            };

          case EAiWebtoonPrepareCharacterGeneratedImageType.CUT:
            return {
              ...item,
              cutImages: item.cutImages?.filter((item) => item.id !== itemDeleteId) ?? [],
            };

          case EAiWebtoonPrepareCharacterGeneratedImageType.EDIT:
            return {
              ...item,
              editImages: item.editImages?.filter((item) => item.id !== itemDeleteId) ?? [],
            };

          default:
            return item;
        }
      })
    );
    setDeletedIds((prevIds) => [...prevIds, itemDeleteId]);
    setIsDataChanged(true);
  };
  const handleBack = () => {
    const page = Number(sessionStorage.getItem("recordCharacterId")) || 1;

    if (page > 1) {
      router.push(`/ai-management/create-character?page=${page}`);
    } else {
      router.push("/ai-management/create-character");
    }
  };

  const handleImageClick = (images: IImageInfo[], index: number) => {
    setCurrentImages(images.map((item) => ({ ...item })));
    setCurrentImageIndex(index);
    setIsModalSliderOpen(true);
  };

  const handleCloseModalSlider = () => {
    setIsModalSliderOpen(false);
  };

  return (
    <>
      <PageHeaderWithoutState
        tab={"generated"}
        onSetTab={(tab) => {
          router.push(`/ai-management/create-character/${idCharacter}/${tab}`);
        }}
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
        onGoBack={handleBack}
      />
      <div className="h-full pb-7 px-9">
        <div className="h-[calc(100vh-220px)] overflow-y-auto overflow-x-hidden">
          {loading ? (
            <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
              <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
            </div>
          ) : listGenerated.length > 0 ? (
            listGenerated.map((item, index) => (
              <ConfigurationSection
                key={item.id}
                title={`${index + 1}) ${moment(item.createdAt).format("DD/MM/YYYY h:mm A")} - ${
                  item.admin.username
                } (Total ${item.collectionImages.length} images)`}
                isLoading={loading}
                isButtonUpdate={false}
                contentProps={{
                  className: "bg-none",
                }}
              >
                <div className="flex rounded-lg max-w-[1440px] m-auto p-2">
                  <div className="w-full">
                    <div className="flex items-center gap-[10px]">
                      <label className="block text-[16px] font-bold mt-[11px]">Model:</label>
                      <span className="font-normal mt-[10px]">
                        {item.model === EAiBaseModelPrepareCharacterGenerateCollectionImages.FLUX
                          ? "Flux"
                          : "Qwen"}
                      </span>
                    </div>
                    <div className="flex items-center gap-[10px]">
                      <label className="block text-[16px] font-bold mt-[11px]">
                        Character Reference:
                      </label>
                      <span className="font-normal mt-[10px]">
                        {item.aiWebtoonCharacter?.name || "New Character"}
                      </span>
                    </div>
                    <div className="flex items-center gap-[10px]">
                      <label className="block text-[16px] font-bold mt-[11px]">
                        Lora Strength:{" "}
                      </label>
                      <span className="font-normal mt-[10px]">
                        {Number(item.loraStrength ?? 1)}
                      </span>
                    </div>
                    {item.seed && (
                      <div className="flex items-center gap-[10px]">
                        <label className="block text-[16px] font-bold mt-[11px]">
                          Seed number:{" "}
                        </label>
                        <span className="font-normal mt-[10px]">{Number(item.seed)}</span>
                      </div>
                    )}

                    <label className="block text-[16px] font-bold mt-[11px]">
                      Character Prompt:
                    </label>
                    <div className="p-3 mt-[10px] border rounded-md w-full mb-4  border-[#D9D9D9] whitespace-pre-wrap">
                      {item.prompt}
                    </div>

                    {item.collectionImages && item.collectionImages.length > 0 && (
                      <>
                        <label className="block text-[16px] font-bold mb-[10px]">Result:</label>
                        <div className="flex flex-wrap gap-2">
                          {item.collectionImages.map((img, index) => (
                            <div
                              className="relative w-[170px] cursor-pointer group"
                              key={img.image + index + item.id}
                            >
                              <Image
                                src={img.image}
                                alt={""}
                                width={163}
                                height={163}
                                className="w-[163px] h-[163px] object-cover border border-dashed border-[#D9D9D9] select-none"
                                onClick={() =>
                                  handleImageClick(
                                    item.collectionImages.map((img) => ({ image: img.image })),
                                    index
                                  )
                                }
                              />
                              <div className="absolute top-2 right-2 flex flex-row gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <div
                                  className="rounded-full p-1 bg-white"
                                  onClick={() =>
                                    handleDeleteImage(
                                      EAiWebtoonPrepareCharacterGeneratedImageType.COLLECTION,
                                      img.image,
                                      item.id,
                                      img.id
                                    )
                                  }
                                >
                                  <DeleteOutlineIcon />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {item.cutImages && item.cutImages.length > 0 && (
                      <>
                        <label className="block text-[16px] font-bold mb-[10px] mt-[20px]">
                          Cut:
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {item.cutImages.map((img, index) => (
                            <div className="relative w-[170px] cursor-pointer group" key={img.id}>
                              <Image
                                src={img.image}
                                alt={""}
                                width={163}
                                height={163}
                                className="w-[163px] h-[163px] object-cover border border-dashed border-[#D9D9D9] select-none"
                                onClick={() =>
                                  handleImageClick(
                                    item.cutImages.map((img) => ({ image: img.image })),
                                    index
                                  )
                                }
                              />
                              <div className="absolute top-2 right-2 flex flex-row gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <div
                                  className="rounded-full p-1 bg-white"
                                  onClick={() =>
                                    handleDeleteImage(
                                      EAiWebtoonPrepareCharacterGeneratedImageType.CUT,
                                      img.image,
                                      item.id,
                                      img.id
                                    )
                                  }
                                >
                                  <DeleteOutlineIcon />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                    {item.editImages && item.editImages.length > 0 && (
                      <>
                        <label className="block text-[16px] font-bold mb-[10px] mt-[20px]">
                          Edit:
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {item.editImages.map((img, index) => (
                            <div className="relative w-[170px] cursor-pointer group" key={img.id}>
                              <Image
                                src={img.image}
                                alt={""}
                                width={163}
                                height={163}
                                className="w-[163px] h-[163px] object-cover border border-dashed border-[#D9D9D9] select-none"
                                onClick={() =>
                                  handleImageClick(
                                    item.editImages.map((img) => ({
                                      image: img.image,
                                      info: img.prompt || "",
                                    })) || [],
                                    index
                                  )
                                }
                              />
                              <div className="absolute top-2 right-2 flex flex-row gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <div
                                  className="rounded-full p-1 bg-white"
                                  onClick={() =>
                                    handleDeleteImage(
                                      EAiWebtoonPrepareCharacterGeneratedImageType.EDIT,
                                      img.image,
                                      item.id,
                                      img.id
                                    )
                                  }
                                >
                                  <DeleteOutlineIcon />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                    <div className="flex justify-end">
                      <Button
                        className="btn btn-md btn-primary w-[100px]"
                        onClick={() => handleSaveCharacter()}
                        disabled={!isDataChanged}
                      >
                        Save
                      </Button>
                    </div>
                  </div>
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
      </div>
      <ImageInfoSliderModal
        images={currentImages}
        isOpen={isModalSliderOpen}
        onClose={handleCloseModalSlider}
        startIndex={currentImageIndex}
      />
    </>
  );
};

export default GeneratedCharacter;
