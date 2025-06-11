import SelectBox from "@/app/components/bases/SelectBox";
import { useAppSelector } from "@/app/hooks/common";
import { Control, Controller } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";

interface LanguageFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}
const LanguageField = ({ name, control }: LanguageFieldProps) => {
  const { languageManagementList } = useAppSelector((state) => state.languageManagement);

  return (
    <Controller
      name={name}
      control={control}
      rules={{ required: "The field is required" }}
      render={({ field: { value, ...rest }, fieldState: { error } }) => (
        <>
          <SelectBox
            {...rest}
            options={languageManagementList.map((i) => ({ label: i.value, value: i.id }))}
            customClassName="text-[14px] w-full"
            placeholder="Language"
            value={value as string}
            defaultValue={value as string}
          />
          {error && <p className="text-red-400">{error.message}</p>}
        </>
      )}
    />
  );
};

export default LanguageField;
