import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import { useRouter } from "next/router";
import { ImageUploadField } from "../components/ImageUploadField";
import { useLetteringUploadPage } from "../hooks/useLetteringUploadPage";

import ModalUI from "@/app/components/bases/ModalUI";
import { EAiLetteringClassificationType } from "@/app/constants/enumBE";

export const CLASSIFICATIONS = [
  { name: "All", value: EAiLetteringClassificationType.ALL },
  { name: "Normal", value: EAiLetteringClassificationType.NORMAL },
  { name: "Adult", value: EAiLetteringClassificationType.ADULT },
];

export default function LetteringUploadPage() {
  const router = useRouter();
  const {
    selectedImages,
    selectedThumbnails,
    isUploading,
    languages,
    letteringTypes,
    form,
    isFormValid,
    handleImageChange,
    handleSelectAllImages,
    toggleSelect,
    deleteSelected,
    handleSubmitUpload,
    isCheckedSFX,
    textErrorUpload,
    setTextErrorUpload,
  } = useLetteringUploadPage();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = form;

  const handleCancel = () => {
    router.push("/ai-management/lettering");
  };

  return (
    <div className="grid grid-rows-[80px_auto_auto] pb-7 px-9 mt-3">
      <div className="text-[28px] font-bold text-[#171717]/90 py-[30px] pb-[10px]">
        Admin {">"} AI Webtoon {">"} Lettering {">"} Upload
      </div>

      <form onSubmit={handleSubmit(handleSubmitUpload)} className="mt-6">
        <table className="w-full border border-[#171717]/30 text-base">
          <tbody>
            {/* Type */}
            <tr className="border-b border-[#171717]/30">
              <td className="border-r border-[#171717]/30 p-4 text-center w-[400px]">Type</td>
              <td className="p-4">
                <div className="flex flex-wrap gap-6">
                  {letteringTypes.map((type) => (
                    <label key={type.id} className="flex items-center gap-2 cursor-pointer">
                      <Input
                        type="radio"
                        value={type.id}
                        className="w-5 h-5 cursor-pointer"
                        {...register("aiLetteringTypeId", { required: "Type is required" })}
                      />
                      {type.title}
                    </label>
                  ))}
                </div>
              </td>
            </tr>

            {/* Classification */}
            <tr className="border-b border-[#171717]/30">
              <td className="border-r border-[#171717]/30 p-4 text-center w-[400px]">
                Classification
              </td>
              <td className="p-4">
                <div className="flex flex-wrap gap-6">
                  {CLASSIFICATIONS.map((cls) => {
                    const disabledClass =
                      cls.value === EAiLetteringClassificationType.ALL && isCheckedSFX;
                    return (
                      <label key={cls.value} className="flex items-center gap-2 cursor-pointer">
                        <Input
                          type="radio"
                          value={cls.value}
                          disabled={disabledClass}
                          className="w-5 h-5 cursor-pointer"
                          {...register("classification", {
                            required: "Classification is required",
                          })}
                        />
                        {cls.name}
                      </label>
                    );
                  })}
                </div>
              </td>
            </tr>

            {/* Language */}
            <tr className="border-b border-[#171717]/30">
              <td className="border-r border-[#171717]/30 p-4 text-center w-[400px]">Language</td>
              <td className="p-4">
                <div className="flex flex-wrap gap-6">
                  {languages.map((lang) => {
                    const disabledLanguage = lang.id === 1 && isCheckedSFX;
                    return (
                      <label key={lang.id} className="flex items-center gap-2 cursor-pointer">
                        <Input
                          type="radio"
                          value={lang.id}
                          disabled={disabledLanguage}
                          className="w-5 h-5 cursor-pointer"
                          {...register("aiLetteringLanguageId", {
                            required: "Language is required",
                          })}
                        />
                        {lang.title}
                      </label>
                    );
                  })}
                </div>
              </td>
            </tr>

            {/* Images */}
            <tr>
              <td className="border-r border-[#171717]/30 p-4 text-center w-[400px]">
                <div className="flex flex-col items-center gap-2">
                  <div>Image</div>
                  {selectedImages.length > 0 && (
                    <div className="flex gap-2 items-center">
                      <Input
                        id="imageAll"
                        type="checkbox"
                        onChange={handleSelectAllImages}
                        className="w-5 h-5 cursor-pointer"
                      />
                      <label htmlFor="imageAll">All Images</label>
                    </div>
                  )}
                </div>
              </td>
              <td className="p-4">
                <ImageUploadField
                  images={selectedImages}
                  selected={selectedThumbnails}
                  onSelect={toggleSelect}
                  onDelete={deleteSelected}
                  onUpload={handleImageChange}
                  isUploading={isUploading}
                  error={form.formState.errors.data?.message}
                />
              </td>
            </tr>
          </tbody>
        </table>

        <div className="flex justify-center gap-4 mt-8">
          <Button className="btn btn-md btn-primary w-[200px]" type="button" onClick={handleCancel}>
            Cancel
          </Button>
          <Button
            className="btn btn-md btn-green-primary w-[200px]"
            type="submit"
            disabled={isUploading || isSubmitting || !isFormValid}
          >
            Confirm
          </Button>
        </div>
      </form>

      <ModalUI
        isOpen={!!textErrorUpload}
        bCloseBtn={false}
        onClose={() => setTextErrorUpload("")}
        className={"max-w-[400px] text-center"}
      >
        <div className="text-center font-bold">{textErrorUpload}</div>
        <Button
          className="btn btn-md btn-green-primary w-[150px] m-auto mt-6"
          type="button"
          onClick={() => setTextErrorUpload("")}
        >
          OK
        </Button>
      </ModalUI>
    </div>
  );
}
