import { Control, Controller } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";
import SelectBox from "@/app/components/bases/SelectBox";
import { useAppSelector } from "@/app/hooks/common";
import { useMemo } from "react";
import { useWatch } from "react-hook-form";

interface GenresField2Props {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}

const GenresField2 = ({ control }: GenresField2Props) => {
  const { genres } = useAppSelector((state) => state.genre);

  // Watch giá trị của Genres 1 để lọc bỏ
  const selectedGenreId = useWatch({ control, name: "genreId" });

  const genreOptions = useMemo(() => {
    return genres
      .filter((genre) => genre.id !== selectedGenreId) // Lọc bỏ genre đã chọn ở Genres 1
      .map((genre) => ({
        label: genre.name,
        value: genre.id,
      }));
  }, [genres, selectedGenreId]);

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
            placeholder="Genres 2"
            value={value || ""}
            defaultValue={value || ""}
          />
          {error && <p className="text-red-400">{error.message}</p>}
        </>
      )}
    />
  );
};

export default GenresField2;
