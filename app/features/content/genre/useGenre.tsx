import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { genreAsyncActions } from "./genreSlice";
import { useCallback } from "react";

const useGenre = () => {
  const dispatch = useAppDispatch();
  const genreState = useAppSelector((state) => state.genre);

  const fetchGenreList = useCallback(() => {
    dispatch(genreAsyncActions.getGenres({}));
  }, [dispatch]);
  return { ...genreState, fetchGenreList };
};

export default useGenre;
