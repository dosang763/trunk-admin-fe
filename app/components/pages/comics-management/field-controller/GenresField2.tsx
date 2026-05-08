import SelectBox from "@/app/components/bases/SelectBox";
import { useAppSelector } from "@/app/hooks/common";
import { getGenres } from "@/app/features/content/genre/genreSlice";
import { useEffect, useMemo } from "react";
import { Control, useWatch } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";

interface GenresField2Props {
  name: keyof ComicForm;
  control?: Control<ComicForm>;
  setValue: (name: keyof ComicForm, value: any) => void;
}

const GenresField2 = ({ control, setValue }: GenresField2Props) => {
  const { genres } = useAppSelector((state) => state.genre);

  const selectedGenreIds = useWatch({ control, name: "genreIds" });
  const firstGenreId = Array.isArray(selectedGenreIds) ? selectedGenreIds[0] : null;
  const secondGenreId =
    Array.isArray(selectedGenreIds) && selectedGenreIds.length > 1 ? selectedGenreIds[1] : null;

  const genreOptions = useMemo(() => {
    return genres
      .filter((genre) => {
        return genre.id !== firstGenreId;
      })
      .map((genre) => ({
        label: genre.name,
        value: genre.id,
      }));
  }, [genres, firstGenreId]);

  // Automatically clear Gen 2 if it duplicates Gen 1
  useEffect(() => {
    if (secondGenreId && secondGenreId === firstGenreId) {
      setValue("genreIds", firstGenreId ? [firstGenreId] : []);
    }
  }, [firstGenreId, secondGenreId, setValue]);

  useEffect(() => {
    getGenres({ type: "content" });
  }, []);

  return (
    <SelectBox
      options={[{ label: "Genres", value: "" }, ...genreOptions]}
      customClassName="text-[14px] w-full"
      placeholder="Genres"
      defaultValue={secondGenreId || ""}
      onChange={(value) => {
        const firstGenre = firstGenreId ? [firstGenreId] : [];
        const newGenreIds = value ? [...firstGenre, value] : firstGenre;
        setValue("genreIds", newGenreIds);
      }}
      maxHeightDropdown="max-h-[250px]"
    />
  );
};

export default GenresField2;
