import SelectBox from "@/app/components/bases/SelectBox";
import { useAppSelector } from "@/app/hooks/common";
import { useEffect, useMemo } from "react";
import { Control, useWatch } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";
import { getGenres } from "@/app/features/content/genre/genreSlice";

interface GenresFieldProps {
  name: keyof ComicForm;
  control?: Control<ComicForm>;
  setValue: (name: keyof ComicForm, value: any) => void;
  field?: {
    value: any;
    onChange: (value: any) => void;
  };
}

const GenresField = ({ control, setValue, field }: GenresFieldProps) => {
  const { genres } = useAppSelector((state) => state.genre);

  const selectedGenreIds = field?.value || useWatch({ control, name: "genreIds" });
  const firstGenreId = Array.isArray(selectedGenreIds) ? selectedGenreIds[0] : null;

  const genreOptions = useMemo(() => {
    return genres.map((genre) => ({
      label: genre.name,
      value: genre.id,
    }));
  }, [genres]);

  const handleChange = (value: any) => {
    const secondGenreId =
      Array.isArray(selectedGenreIds) && selectedGenreIds.length > 1 ? selectedGenreIds[1] : null;

    const finalSecondGenreId = secondGenreId === value ? null : secondGenreId;

    const newGenreIds = value
      ? finalSecondGenreId
        ? [value, finalSecondGenreId]
        : [value]
      : finalSecondGenreId
      ? [finalSecondGenreId]
      : [];

    if (field?.onChange) {
      field.onChange(newGenreIds);
    } else {
      setValue("genreIds", newGenreIds);
    }
  };

  useEffect(() => {
    getGenres({ type: "content" });
  }, []);

  return (
    <SelectBox
      options={genreOptions}
      customClassName="text-[14px] w-full"
      placeholder="Genres"
      defaultValue={firstGenreId || ""}
      onChange={handleChange}
      maxHeightDropdown="max-h-[250px]"
    />
  );
};

export default GenresField;
