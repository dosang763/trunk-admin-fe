import { Input } from "@/app/components/bases/Input";
import { Control, Controller } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";

interface FifteenFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}

const FIFTEEN_AGE = {
  id: 1,
  value: "fifteen",
};

const FifteenField = ({ name, control }: FifteenFieldProps) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, value, ...rest }, fieldState: { error } }) => (
        <>
          <div className="flex items-center gap-5 flex-wrap">
            <div className="flex items-center gap-2">
              <Input
                id="fifteen"
                {...rest}
                type="checkbox"
                checked={!!value}
                onChange={(e) => {
                  onChange(e.target.checked);
                }}
                className="w-5 h-5 cursor-pointer"
              />
              <label htmlFor="fifteen" className="cursor-pointer select-none">
                15+
              </label>
            </div>
          </div>
          {error && <p className="text-red-400">{error.message}</p>}
        </>
      )}
    />
  );
};

export default FifteenField;
