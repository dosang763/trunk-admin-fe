import { Control, Controller } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";
import { Input } from "@/app/components/bases/Input";
import classNames from "classnames";

interface TitleFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}

const TitleField = ({ control }: TitleFieldProps) => {
  return (
    <Controller
      name="title"
      control={control}
      rules={{ required: "The field is required" }}
      render={({ field, fieldState: { error } }) => (
        <>
          <Input
            {...field}
            className={classNames("input-border input-sm w-1/2", error && "!border-red-400")}
          />
          {error && <p className="text-red-400">{error.message}</p>}
        </>
      )}
    />
  );
};

export default TitleField;
