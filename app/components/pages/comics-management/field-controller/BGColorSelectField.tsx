import { Control, Controller } from "react-hook-form";
import { Input } from "@/app/components/bases/Input";
import { EpisodeForm } from "@/app/features/content/comic/comicType";

interface BGColorSelectFieldProps {
  name: keyof EpisodeForm;
  control: Control<EpisodeForm>;
}

const BGColorSelectField = ({ control }: BGColorSelectFieldProps) => {
  return (
    <Controller
      name="bgColor"
      control={control}
      render={({ field }) => (
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-2">
            <Input
              id="lightMode"
              {...field}
              type="radio"
              value="#ffffff"
              checked={field.value === "#ffffff"}
              className="w-5 h-5 cursor-pointer"
            />
            <label htmlFor="lightMode" className="cursor-pointer select-none">
              White(#FFFFFF)
            </label>
          </div>
          <div className="flex items-center gap-2">
            <Input
              id="darkMode"
              {...field}
              type="radio"
              value="#000000"
              checked={field.value === "#000000"}
              className="w-5 h-5 cursor-pointer"
            />
            <label htmlFor="darkMode" className="cursor-pointer select-none">
              Black(#000000)
            </label>
          </div>
        </div>
      )}
    />
  );
};

export default BGColorSelectField;
