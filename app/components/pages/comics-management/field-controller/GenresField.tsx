import SelectBox from "@/app/components/bases/SelectBox";
import { useAppSelector } from "@/app/hooks/common";
import { useMemo } from "react";
import { Control, useWatch } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";

interface GenresFieldProps {
  name: keyof ComicForm;
  control?: Control<ComicForm>;
  setValue: (name: keyof ComicForm, value: any) => void;
}

const GenresField = ({ control, setValue }: GenresFieldProps) => {
  const { genres } = useAppSelector((state) => state.genre);

  // Watch giá trị từ form state thay vì dùng local state
  const selectedGenreIds = useWatch({ control, name: "genreIds" });
  const firstGenreId = Array.isArray(selectedGenreIds) ? selectedGenreIds[0] : null;

  const genreOptions = useMemo(() => {
    return genres.map((genre) => ({
      label: genre.name,
      value: genre.id,
    }));
  }, [genres]);

  return (
    <SelectBox
      options={genreOptions}
      customClassName="text-[14px] w-full"
      placeholder="Genres"
      defaultValue={firstGenreId || ""} // Sử dụng defaultValue
      onChange={(value) => {
        console.log("GenresField - onChange value:", value);
        // Lấy genre thứ 2 hiện tại (nếu có)
        const secondGenreId =
          Array.isArray(selectedGenreIds) && selectedGenreIds.length > 1
            ? selectedGenreIds[1]
            : null;
        // Tạo array mới với genre đầu tiên mới và giữ nguyên genre thứ 2
        const newGenreIds = value
          ? secondGenreId
            ? [value, secondGenreId]
            : [value]
          : secondGenreId
          ? [secondGenreId]
          : [];
        console.log("GenresField - newGenreIds:", newGenreIds);
        setValue("genreIds", newGenreIds);
      }}
    />
  );
};

export default GenresField;
