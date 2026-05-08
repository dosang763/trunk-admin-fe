import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { AiCharacterService } from "../features/ai-webtoon/create-character/services/ListPrepareCharacterService";
import {
  IItemImageGenerated,
  IGeneratedPrepare,
  IImageInfo,
} from "../features/ai-webtoon/create-character/types/ListPrepareCharacterTypes";
// import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../hooks/common";
import { resizeTextareaByContent } from "../utils/utils";
import { Button } from "./bases/Button";
import PageHeaderWithoutState from "./commons/PageHeaderWithoutState";
import DeleteOutlineIcon from "./icons/DeleteOutlineIcon";
import LoadingIcon from "./icons/LoadingIcon";
import ImageInfoSliderModal from "./modals/ImageInfoSliderModal";
import ImageSliderModal from "./modals/ImageSliderModal";
import SelectCutModal from "./modals/SelectCutModal";

const EditCharacterPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { idCharacter } = router.query;
  const [loading, setLoading] = useState(false);
  const [characterName, setCharacterName] = useState<string>("");
  const [listGenerated, setListGenerated] = useState<IGeneratedPrepare[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalSliderOpen, setIsModalSliderOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [promptCharacter, setPromptCharacter] = useState<string>("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editImages, setEditImages] = useState<IItemImageGenerated[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [modalResetTrigger, setModalResetTrigger] = useState(false);
  const [alleditImages, setAllEditImages] = useState<IImageInfo[]>([]);
  const [previousEditLength, setPreviousEditLength] = useState(0);
  const [openModalImgSelected, setOpenModalImgSelected] = useState(false);

  const handleTabChange = (tab: string) => {
    router.push(`/ai-management/create-character/${idCharacter}/${tab}`);
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = (image?: string, itemId?: string) => {
    setIsModalOpen(false);
    if (image) {
      setSelectedImage(image);
      setSelectedItemId(itemId || null);
      const selectedItem = listGenerated.find((item) => item.id === Number(itemId));
      setPreviousEditLength(selectedItem?.editImages?.length ?? 0);
    }
  };

  const getListGenerated = useCallback(async () => {
    const res = await AiCharacterService.getListGeneratedPrepareCharacter(Number(idCharacter));
    setListGenerated(res.data.data);
  }, [idCharacter]);

  useEffect(() => {
    const fetchCharacterName = async () => {
      if (!idCharacter) return;
      try {
        const res = await AiCharacterService.getCharacterCreatedId(Number(idCharacter));
        if (res) {
          setCharacterName(res.data.data.name);
        }
      } catch (error) {
        console.error("Error fetching character name:", error);
        if (
          axios.isAxiosError(error) &&
          error?.response?.data?.message.message.includes("Prepare character not found")
        ) {
          router.push("/ai-management/create-character");
        }
      }
    };

    fetchCharacterName();
  }, [idCharacter, router]);

  useEffect(() => {
    getListGenerated();
  }, [getListGenerated]);

  const handleBack = () => {
    const page = Number(sessionStorage.getItem("recordCharacterId")) || 1;

    if (page > 1) {
      router.push(`/ai-management/create-character?page=${page}`);
    } else {
      router.push("/ai-management/create-character");
    }
  };

  const handleEdit = async () => {
    if (!selectedImage) return;

    try {
      setEditImages([]);
      setLoading(true);
      const response = await AiCharacterService.genEditImages(Number(selectedItemId), {
        collectionImage: selectedImage,
        prompt: promptCharacter,
      });
      if (response) {
        const intervalId = setInterval(async () => {
          const prepareResponse = await AiCharacterService.getPrepareCharacterGenerated(
            Number(selectedItemId)
          );
          if (prepareResponse) {
            const allEdits = prepareResponse.data.data.editImages;

            if (allEdits.length > previousEditLength) {
              clearInterval(intervalId);

              const newEdits = allEdits.slice(0, allEdits.length - previousEditLength);
              setAllEditImages(allEdits);
              setEditImages(newEdits);
              setPreviousEditLength(allEdits.length);
              setLoading(false);
              dispatch(
                toastMessageActions.addToastMessage({
                  title: "Successfully",
                  description: "Generate edit successfully",
                  type: "success",
                })
              );
            }
          }
        }, 2_000);
      }
    } catch (error) {
      setLoading(false);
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
    }
  };

  const handleDeleteSelectedImage = () => {
    setSelectedImage(null);
    setSelectedItemId(null);
    resetModalSelection();
  };

  const resetModalSelection = () => {
    setModalResetTrigger((prev) => !prev);
  };
  const handleImageClick = (index: number) => {
    setCurrentImageIndex(index);
    setIsModalSliderOpen(true);
  };

  const handleCloseModalSlider = () => {
    setIsModalSliderOpen(false);
  };
  return (
    <>
      <PageHeaderWithoutState
        tab={"edit"}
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
          1. Edit
        </p>

        <div className="border rounded-lg p-[10px]">
          <Button className="btn btn-primary btn-md w-[100px] mb-[10px]" onClick={handleOpenModal}>
            Select Image
          </Button>
          {selectedImage && (
            <div className="relative w-[170px] cursor-pointer group">
              <Image
                src={selectedImage}
                alt={""}
                width={163}
                height={163}
                className="w-[163px] h-[163px] object-cover select-none"
                onClick={() => {
                  if (selectedImage) setOpenModalImgSelected(true);
                  // dispatch(
                  //   modalSliceActions.addToQueue({
                  //     type: "popup/preview-image-modal",
                  //     propsState: selectedImage,
                  //   })
                  // );
                }}
              />
              <div className="absolute top-2 right-2 flex flex-row gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="rounded-full p-1 bg-white" onClick={handleDeleteSelectedImage}>
                  <DeleteOutlineIcon />
                </div>
              </div>
            </div>
          )}

          <label className="block text-[16px] font-bold mt-[10px]">Character Prompt</label>
          <textarea
            rows={5}
            value={promptCharacter}
            onChange={(e) => {
              setPromptCharacter(e.target.value), resizeTextareaByContent(e.target);
            }}
            placeholder="Write what to generate"
            className="p-3 border rounded-md w-full  mt-[10px] border-[#D9D9D9] overflow-hidden resize-none"
          />
          <Button
            className="btn btn-primary btn-md w-[100px] mb-[10px]"
            onClick={handleEdit}
            disabled={!selectedImage || loading || !promptCharacter}
          >
            {loading && (
              <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
                <LoadingIcon className="fill-icon-disabled animate-spin w-full h-full" />
              </div>
            )}
            Generate
          </Button>
        </div>

        <p className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
          2. Result
        </p>

        <div className="flex flex-wrap gap-4">
          {editImages.map((image, index) => (
            <div
              key={index}
              className="relative w-[170px] cursor-pointer group "
              onClick={() => handleImageClick(index)}
            >
              <Image
                src={image.image}
                alt={`Cut image ${index + 1}`}
                width={163}
                height={163}
                className="w-[163px] h-[163px] object-cover select-none"
              />
            </div>
          ))}
        </div>
      </div>
      <SelectCutModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        listGenerated={listGenerated}
        resetSelection={resetModalSelection}
        modalResetTrigger={modalResetTrigger}
      />
      <ImageInfoSliderModal
        images={editImages.map((img) => ({
          image: img.image,
          info: img?.prompt || "",
        }))}
        isOpen={isModalSliderOpen}
        onClose={handleCloseModalSlider}
        startIndex={currentImageIndex}
      />
      <ImageSliderModal
        images={[selectedImage ?? ""]}
        isOpen={openModalImgSelected}
        onClose={() => setOpenModalImgSelected(false)}
        startIndex={0}
      />
    </>
  );
};

export default EditCharacterPage;
