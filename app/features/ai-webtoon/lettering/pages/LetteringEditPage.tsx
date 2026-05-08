import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import { useRouter } from "next/router";
import { ImageUploadField } from "../components/ImageUploadField";
import { useLetteringEditPage } from "../hooks/useLetteringEditlPage";
import { CLASSIFICATIONS } from "./LetteringUploadPage";
import { EAiLetteringClassificationType } from "@/app/constants/enumBE";

const LetteringEditPage = () => {
  const router = useRouter();

  const {
    dataDetailLetting,
    setDataDetailLetting,
    image,
    isUploading,
    languages,
    letteringTypes,
    form,
    isFormValid,
    handleImageChange,
    handleSubmitUpload,
    selectedThumbnail,
    setSelectedThumbnail,
    deleteSelected,
    isCheckedSFX,
  } = useLetteringEditPage();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = form;

  const handleCancel = () => {
    router.back();
  };

  if (!dataDetailLetting) return null;

  return (
    <div className="grid grid-cols-none grid-rows-[80px_80px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
        Admin {">"} AI Webtoon {">"} Edit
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
                        checked={dataDetailLetting.aiLetteringTypeId === type.id}
                        className="w-5 h-5 cursor-pointer"
                        {...register("aiLetteringTypeId", { required: "Type is required" })}
                        onChange={() =>
                          setDataDetailLetting(() => ({
                            ...dataDetailLetting,
                            aiLetteringTypeId: type.id,
                          }))
                        }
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
                          checked={dataDetailLetting.classification === cls.value}
                          disabled={disabledClass}
                          className="w-5 h-5 cursor-pointer"
                          {...register("classification", {
                            required: "Classification is required",
                          })}
                          onChange={() =>
                            setDataDetailLetting(() => ({
                              ...dataDetailLetting,
                              classification: cls.value,
                            }))
                          }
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
                          checked={dataDetailLetting.aiLetteringLanguageId === lang.id}
                          disabled={disabledLanguage}
                          className="w-5 h-5 cursor-pointer"
                          {...register("aiLetteringLanguageId", {
                            required: "Language is required",
                          })}
                          onChange={() =>
                            setDataDetailLetting(() => ({
                              ...dataDetailLetting,
                              aiLetteringLanguageId: lang.id,
                            }))
                          }
                        />
                        {lang.title}
                      </label>
                    );
                  })}
                </div>
              </td>
            </tr>

            {/* Name */}
            <tr className="border-b border-[#171717]/30">
              <td className="border-r border-[#171717]/30 p-4 text-center w-[400px]">Name</td>
              <td className="p-4">
                <Input
                  type="text"
                  value={dataDetailLetting?.name}
                  className="p-4 inline-flex border border-[#171717]/30"
                  placeholder="Enter name"
                  {...register("name", { required: "Type is required" })}
                  onChange={(e) =>
                    setDataDetailLetting(() => ({
                      ...dataDetailLetting,
                      name: e.target.value,
                    }))
                  }
                />
              </td>
            </tr>

            {/* Extension */}
            <tr className="border-b border-[#171717]/30">
              <td className="border-r border-[#171717]/30 p-4 text-center w-[400px]">Extension</td>
              <td className="p-4">
                <div className="flex flex-wrap gap-6 uppercase">{dataDetailLetting?.extension}</div>
              </td>
            </tr>

            {/* Images */}
            <tr>
              <td className="border-r border-[#171717]/30 p-4 text-center w-[400px]">
                <div className="flex flex-col items-center gap-2">
                  <div>Image</div>
                </div>
              </td>
              <td className="p-4">
                <ImageUploadField
                  images={image ? [image] : []}
                  selected={selectedThumbnail ? [selectedThumbnail] : []}
                  onSelect={(value) => setSelectedThumbnail(selectedThumbnail ? "" : value)}
                  onDelete={deleteSelected}
                  onUpload={handleImageChange}
                  isUploading={isUploading}
                  error={""}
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
    </div>
  );
};

export default LetteringEditPage;
