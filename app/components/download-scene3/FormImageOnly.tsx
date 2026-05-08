import { useRouter } from "next/router";
import React, { useCallback, useRef } from "react";
import { AiImage3Service } from "../../API/AIGenImage3";
import { FileService, TUploadOptions } from "../../API/FileService";
import { Button } from "../bases/Button";
import PlusIconWhite from "../icons/PlusIconWhite";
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
  const { idStory3 } = router.query;

  const handleUploadFile = useCallback(async (file?: File) => {
    if (!file || !idStory3) return;

    const params: TUploadOptions = {
      file: file,
    };
    const response = await FileService.uploadContentImage(params);

    const { data } = response.data;
    const image = data.publicUrl;
    await AiImage3Service.updateEffects3(Number(idStory3), {
      effects: [...uploadedEffectsRef.current, image],
    });
    if (inputRef.current) inputRef.current.value = "";

    return image;
  }, []);

  const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    const imageUrl = await handleUploadFile(file);
    if (imageUrl) handleAddEffect(imageUrl);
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
              <img src={effect} alt="" className="w-24" />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FormImage;
