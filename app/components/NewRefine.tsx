import Image from "next/image";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Character } from "../API/CharacterService.type";
import { AiCharacterService } from "../features/ai-webtoon/create-character/services/ListPrepareCharacterService";
import { Button } from "./bases/Button";
import PageHeaderWithoutState from "./commons/PageHeaderWithoutState";
import DeleteOutlineIcon from "./icons/DeleteOutlineIcon";
import LoadingIcon from "./icons/LoadingIcon";

const NewRefinePage = () => {
  const router = useRouter();
  const { idRefine } = router.query;
  const [loading, setLoading] = useState(false);
  const [characterName, setCharacterName] = useState<string>("");
  const [promptCharacter, setPromptCharacter] = useState<string>("");
  const [selectCharacter, setSelectCharacter] = useState<Character | undefined>();
  const [numberOfImages, setNumberOfImages] = useState<string | number>(1);
  const [imageResult, setImageResult] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleTabChange = (tab: string) => {
    router.push(`/ai-management/create-character/refine/${idRefine}/${tab}`);
  };

  const handleClear = () => {
    setSelectCharacter(undefined);
    setPromptCharacter("");
  };

  const handleDeleteImage = (index: number) => {
    setImageResult((prevImages) => prevImages.filter((_, i) => i !== index));
  };

  useEffect(() => {
    const fetchCharacterName = async () => {
      if (!idRefine) return;
      try {
        const res = await AiCharacterService.getCharacterCreatedId(Number(idRefine));
        setCharacterName(res.data.data.name);
      } catch (error) {
        console.error("Error fetching character name:", error);
      }
    };

    fetchCharacterName();
  }, [idRefine]);

  const handleBack = () => {
    const page = Number(sessionStorage.getItem("recordCharacterId")) || 1;

    if (page > 1) {
      router.push(`/ai-management/create-character?page=${page}`);
    } else {
      router.push("/ai-management/create-character");
    }
  };

  const handleDeleteSelectedImage = () => {
    setSelectedImage(null);
  };

  return (
    <>
      <PageHeaderWithoutState
        tab={""}
        onSetTab={handleTabChange}
        onGoBack={handleBack}
        tabOptions={[
          { label: "Refine", value: "refined" },
          { label: "New", value: "" },
        ]}
        additionalClass="mt-0"
        pageTitle={
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
            Admin {">"} AI Webtoon {">"} Create Character {">"} Refine {characterName}
          </div>
        }
      />

      <div className="h-full pb-7 px-9">
        <p className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
          1. Refine
        </p>
        <div className="border rounded-lg p-[10px]">
          <div className="flex justify-end gap-[10px]">
            <Button className="btn btn-md btn-secondary w-[100px]" onClick={handleClear}>
              Clear
            </Button>
            <Button
              className="btn btn-primary btn-md w-[100px] gap-[5px]"
              disabled={loading || !promptCharacter || !numberOfImages}
            >
              {loading && (
                <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
                  <LoadingIcon className="fill-icon-disabled animate-spin" />
                </div>
              )}
              Refine
            </Button>
          </div>

          <div className="flex items-center mt-[10px] gap-[10px]">
            <Button className="btn btn-primary btn-md">Select Image</Button>
            <label>Number of images:</label>
            <div className="w-[56px]">
              <input
                type="number"
                value={numberOfImages}
                onChange={(e) => setNumberOfImages(e.target.value ?? "")}
                className="input-md input-border !border-[1px] mr-[25px] h-10 text-left rounded-xl w-full font-input outline-none text-[#171717]/90"
              />
            </div>
          </div>
          {selectedImage && (
            <div className="relative w-[170px] cursor-pointer group">
              <Image
                src={selectedImage}
                alt={""}
                width={163}
                height={163}
                className="w-[163px] h-[163px] object-cover"
              />
              <div className="absolute top-2 right-2 flex flex-row gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="rounded-full p-1 bg-white" onClick={handleDeleteSelectedImage}>
                  <DeleteOutlineIcon />
                </div>
              </div>
            </div>
          )}

          <label className="block text-[16px] font-bold mt-[10px]">Character prompt</label>

          <textarea
            rows={5}
            value={promptCharacter}
            onChange={(e) => setPromptCharacter(e.target.value)}
            placeholder="Write what to generate"
            className="p-3 border rounded-md w-full  mt-[10px] border-[#D9D9D9]"
          />
        </div>
        <p className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
          2. Result
        </p>
        <div className="ml-[30px] flex flex-wrap gap-[16px] relative">
          {imageResult.map((itemImg, index) => (
            <div className="mt-4" key={index}>
              <div className="relative w-[251px] cursor-pointer group">
                <Image
                  src={itemImg}
                  alt={`Generated Image ${index}`}
                  width="251px"
                  height="251px"
                />
                <div className="absolute top-2 right-2 flex flex-row gap-1">
                  <div
                    className="rounded-full p-1 bg-white opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleDeleteImage(index)}
                  >
                    <DeleteOutlineIcon />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default NewRefinePage;
