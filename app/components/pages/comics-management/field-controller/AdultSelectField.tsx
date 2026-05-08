import { Control, Controller } from "react-hook-form";
import { Input } from "@/app/components/bases/Input";
import { ComicForm } from "../ComicUploadForm";

interface AdultSelectFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}

const AdultSelectField = ({ control }: AdultSelectFieldProps) => {
  return (
    <Controller
      name="isAdult"
      control={control}
      render={({ field: { onChange, ...field } }) => (
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-2">
            <Input
              id="Adult"
              {...field}
              type="radio"
              value={1}
              checked={field.value === 1}
              onChange={(e) => onChange(Number(e.target.value))}
              className="w-5 h-5 cursor-pointer"
            />
            <label htmlFor="Adult" className="cursor-pointer select-none">
              Adult
            </label>
          </div>
          <div className="flex items-center gap-2">
            <Input
              id="Non-adult"
              {...field}
              type="radio"
              value={0}
              checked={field.value === 0}
              onChange={(e) => onChange(Number(e.target.value))}
              className="w-5 h-5 cursor-pointer"
            />
            <label htmlFor="Non-adult" className="cursor-pointer select-none">
              Non-adult
            </label>
          </div>
        </div>
      )}
    />
  );
};

export default AdultSelectField;
