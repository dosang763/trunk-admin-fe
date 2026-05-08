import { Control, Controller } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";
import SelectBox from "@/app/components/bases/SelectBox";
import { useAppSelector } from "@/app/hooks/common";

interface AuthorsFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}

const AuthorsField = ({ control }: AuthorsFieldProps) => {
  const { authors } = useAppSelector((state) => state.author);
  return (
    <Controller
      name="authorId"
      control={control}
      rules={{
        required: "The field is required",
      }}
      render={({ field: { value, ...rest }, fieldState: { error } }) => (
        <>
          <SelectBox
            {...rest}
            options={authors.map((i) => ({ label: i.name, value: i.id }))}
            customClassName="text-[14px] w-full"
            placeholder="Authors"
            value={value || ""}
            defaultValue={value || ""}
            maxHeightDropdown="max-h-[250px]"
          />
          {error && <p className="text-red-400">{error.message}</p>}
        </>
      )}
    />
  );
};

export default AuthorsField;
