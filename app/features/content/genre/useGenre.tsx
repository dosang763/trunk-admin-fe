import { useAppSelector } from "@/app/hooks/common";

const useGenre = () => {
  const genreState = useAppSelector((state) => state.genre);
  return { ...genreState };
};

export default useGenre;
