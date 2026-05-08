import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import UploadLargeIcon from "@/app/components/icons/UploadLargeIcon";
import Image from "next/image";
import { useRouter } from "next/router";
import { useTrainingBLoraAddCharacter } from "../hooks/useTrainingBLoraAddCharacter";

const TrainingBLoraPageAddCharacter: React.FC = () => {
  const router = useRouter();
  const {
    nameCharacter,
    setNameCharacter,
    avatarPreview,
    loading,
    characterDetail,
    isEdit,
    handleFileChange,
    handleAddCharacter,
    hasDataChanged,
    characterId,
  } = useTrainingBLoraAddCharacter();

  return (
    <div className="h-full pb-7 px-9">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
        Admin {">"} AI Webtoon {">"} Training B Lora {">"}{" "}
        {isEdit ? <span>{characterDetail?.name}</span> : <span> Add Style</span>}
      </div>
      {loading ? (
        <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
          <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-6 mt-[30px]">
            <div>
              {/* Name */}
              <label className="block text-[16px] font-bold text-gray-700 mb-2">Name</label>
              <Input
                type="text"
                value={nameCharacter}
                className="w-[332px] border rounded-lg px-4 py-2 mb-2"
                placeholder="Name"
                onChange={(e) => setNameCharacter(e.target.value)}
              />
            </div>

            {/* Avatar Upload with Preview */}
            <div className="flex flex-col">
              <label className="block text-[16px] font-bold text-gray-700 mb-2">Avatar</label>
              <div className="relative">
                {avatarPreview ? (
                  <div className="relative">
                    <Image
                      src={avatarPreview}
                      alt="Avatar Preview"
                      width={296}
                      height={296}
                      className="w-[296px] h-[296px] object-cover rounded-lg mb-2"
                    />
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-[296px] h-[319px] border-[1px] border-solid border-[#0000004D] rounded-lg cursor-pointer bg-[#E7E7E7]">
                    <UploadLargeIcon />
                    <span className="mt-2 text-sm text-[#1E1E1E]">Upload image</span>
                    <p className="text-[15px] text-[#A9ACB4] mt-[18px]">JPG, PNG up to 50MB</p>
                  </label>
                )}
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  accept=".jpg,.jpeg,.png"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-[100px] gap-[30px]">
            <Button
              className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px]"
              onClick={() => router.back()}
            >
              Go Back
            </Button>
            <Button
              type="submit"
              className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px]"
              disabled={!nameCharacter || !avatarPreview || (isEdit && !hasDataChanged)}
              onClick={handleAddCharacter}
            >
              Save
            </Button>

            {characterId && (
              <>
                <Button
                  className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px]"
                  onClick={() =>
                    router.push(`/ai-management/training-b-lora/character/${characterId}/training`)
                  }
                >
                  Train AI
                </Button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default TrainingBLoraPageAddCharacter;
