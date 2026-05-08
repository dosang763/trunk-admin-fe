import { Control, Controller } from "react-hook-form";
import { Input } from "@/app/components/bases/Input";
import { ComicForm } from "../ComicUploadForm";

interface AdultTypeSelectFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}

const AdultTypeSelectField = ({ control }: AdultTypeSelectFieldProps) => {
  return (
    <Controller
      name="adultImageType"
      control={control}
      render={({ field: { onChange, ...field } }) => (
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-2">
            <Input
              id="19+"
              {...field}
              type="radio"
              value={"19+"}
              checked={field.value === "19+"}
              onChange={(e) => onChange(e.target.value)}
              className="w-5 h-5 cursor-pointer"
            />
            <label htmlFor="Adult" className="cursor-pointer select-none">
              Adult(19+)
            </label>
          </div>
          <div className="flex items-center gap-2">
            <Input
              id="17.5"
              {...field}
              type="radio"
              value={"17.5+"}
              checked={field.value === "17.5+"}
              onChange={(e) => onChange(e.target.value)}
              className="w-5 h-5 cursor-pointer"
            />
            <label htmlFor="Non-adult" className="cursor-pointer select-none">
              Adult(17.5)
            </label>
          </div>
        </div>
      )}
    />
  );
};

export default AdultTypeSelectField;
