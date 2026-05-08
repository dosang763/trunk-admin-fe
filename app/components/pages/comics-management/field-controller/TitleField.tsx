import { Input } from "@/app/components/bases/Input";
import classNames from "classnames";
import { Control, Controller, FieldValues, Path } from "react-hook-form";

interface TitleFieldProps<TFieldValues extends FieldValues = FieldValues> {
  name: Path<TFieldValues>;
  control: Control<TFieldValues>;
}

const TitleField = <TFieldValues extends FieldValues = FieldValues>({
  name,
  control,
}: TitleFieldProps<TFieldValues>) => {
  return (
    <Controller
      name={name}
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
