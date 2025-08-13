import { Control, Controller } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";
import SelectBox from "@/app/components/bases/SelectBox";
import { useAppSelector } from "@/app/hooks/common";
import { useMemo } from "react";

interface GenresFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}

const GenresField = ({ control }: GenresFieldProps) => {
  const { genres } = useAppSelector((state) => state.genre);

  const genreOptions = useMemo(() => {
    return genres.map((genre) => ({
      label: genre.title,
      value: genre.id,
    }));
  }, [genres]);

  return (
    <Controller
      name="genreId"
      control={control}
      rules={{ required: "The field is required" }}
      render={({ field: { value, ...rest }, fieldState: { error } }) => (
        <>
          <SelectBox
            {...rest}
            options={genreOptions}
            customClassName="text-[14px] w-full"
            placeholder="Genres"
            value={value || ""}
            defaultValue={value || ""}
          />
          {error && <p className="text-red-400">{error.message}</p>}
        </>
      )}
    />
  );
};

export default GenresField;
