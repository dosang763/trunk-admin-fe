import SelectBox from "@/app/components/bases/SelectBox";
import { useAppSelector } from "@/app/hooks/common";
import { Control, Controller } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";

interface LanguageFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}
const LanguageField = ({ name, control }: LanguageFieldProps) => {
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);

  return (
    <Controller
      name={name}
      control={control}
      rules={{ required: "The field is required" }}
      render={({ field: { value, ...rest }, fieldState: { error } }) => (
        <>
          <SelectBox
            {...rest}
            options={languagesSupport.map((i) => ({ label: i.name, value: i.code }))}
            customClassName="text-[14px] w-full"
            placeholder="Language"
            value={value as string}
            defaultValue={value as string}
            maxHeightDropdown="max-h-[250px]"
          />
          {error && <p className="text-red-400">{error.message}</p>}
        </>
      )}
    />
  );
};

export default LanguageField;
