import { AiImage3Service } from "@/app/API/AIGenImage3";
import { Button } from "@/app/components/bases/Button";
import CloseChatIcon from "@/app/components/icons/CloseChatIcon";
import PlusIconWhite from "@/app/components/icons/PlusIconWhite";
import { useRouter } from "next/router";
import React, { useRef } from "react";

interface FormImageProps {
  isGenerating: boolean;
  uploadedEffectsRef: React.MutableRefObject<string[]>;
  handleAddEffect: (image: string) => void;
}

const FormImage: React.FC<FormImageProps> = ({
  isGenerating,
  uploadedEffectsRef,
  handleAddEffect,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { idStory } = router.query;

  // const handleUploadFile = useCallback(async (file?: File) => {
  //   if (!file || !idStory) return;

  //   const params: TUploadOptions = {
  //     folder: "common",
  //     file: file,
  //   };
  //   const response = await FileService.uploadImage(params);

  //   const { data } = response.data;
  //   const image = `${process.env.NEXT_PUBLIC_IMAGE_SERVER}/${data}`;
  //   await AiImage3Service.updateEffects3(Number(idStory), {
  //     effects: [...uploadedEffectsRef.current, image],
  //   });
  //   if (inputRef.current) inputRef.current.value = "";

  //   return image;
  // }, []);

  const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    // const imageUrl = await handleUploadFile(file);
    // if (imageUrl) handleAddEffect(imageUrl);
  };

  const handleRemoveItem = async (idx: number) => {
    await AiImage3Service.updateEffects3(Number(idStory), {
      effects: [
        ...uploadedEffectsRef.current.slice(0, idx),
        ...uploadedEffectsRef.current.slice(idx + 1),
      ],
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="">
        <Button
          disabled={isGenerating}
          className="btn btn-primary px-6 py-2 rounded-lg gap-2"
          onClick={() => inputRef.current?.click()}
        >
          <PlusIconWhite className="w-4 h-4" />
          Add Image
        </Button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        className="hidden"
      />
      <div className="grid grid-cols-3 gap-4 mt-5 max-h-[600px] overflow-auto">
        {uploadedEffectsRef.current.map((effect, idx) => {
          return (
            <div
              key={idx}
              className="relative w-full aspect-square flex items-center justify-center border"
              onClick={() => handleAddEffect(effect)}
            >
              <div
                className="absolute top-0 right-0 z-10"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveItem(idx);
                }}
              >
                <CloseChatIcon />
              </div>
              <img src={effect} alt="" className="w-24" />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FormImage;
