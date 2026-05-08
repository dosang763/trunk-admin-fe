import { Control, Controller } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";
import classNames from "classnames";

interface DescriptionFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}

const DescriptionField = ({ control }: DescriptionFieldProps) => {
  return (
    <Controller
      name="description"
      control={control}
      rules={{
        required: "The field is required",
      }}
      render={({ field, fieldState: { error } }) => (
        <>
          <textarea
            {...field}
            className={classNames(
              "input-border h-[175px] w-full p-3 rounded-xl",
              error && "!border-red-400"
            )}
          />
          {error && <p className="text-red-400">{error.message}</p>}
        </>
      )}
    />
  );
};

export default DescriptionField;
