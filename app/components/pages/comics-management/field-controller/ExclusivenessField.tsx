import { Control, Controller } from "react-hook-form";
import { Input } from "@/app/components/bases/Input";
import { ComicForm } from "../ComicUploadForm";
import { EXCLUSIVENESS } from "@/app/utils/enum";

interface ExclusivenessFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}

const ExclusivenessField = ({ control }: ExclusivenessFieldProps) => {
  return (
    <Controller
      name="exclusiveness"
      control={control}
      render={({ field: { onChange, ...field } }) => (
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-2">
            <Input
              id="sold_out"
              {...field}
              type="radio"
              value={EXCLUSIVENESS.SOLD_OUT}
              checked={field.value === EXCLUSIVENESS.SOLD_OUT}
              onChange={(e) => onChange(e.target.value)}
              className="w-5 h-5 cursor-pointer"
            />
            <label htmlFor="sold_out" className="cursor-pointer select-none">
              Sold out
            </label>
          </div>
          <div className="flex items-center gap-2">
            <Input
              id="exclusive"
              {...field}
              type="radio"
              value={EXCLUSIVENESS.EXCLUSIVE}
              checked={field.value === EXCLUSIVENESS.EXCLUSIVE}
              onChange={(e) => onChange(e.target.value)}
              className="w-5 h-5 cursor-pointer"
            />
            <label htmlFor="exclusive" className="cursor-pointer select-none">
              Exclusive
            </label>
          </div>
          <div className="flex items-center gap-2">
            <Input
              id="not_exclusive"
              {...field}
              type="radio"
              value={EXCLUSIVENESS.non_exclusive}
              checked={field.value === EXCLUSIVENESS.non_exclusive}
              onChange={(e) => onChange(e.target.value)}
              className="w-5 h-5 cursor-pointer"
            />
            <label htmlFor="not_exclusive" className="cursor-pointer select-none">
              Non-exclusive
            </label>
          </div>
        </div>
      )}
    />
  );
};

export default ExclusivenessField;
