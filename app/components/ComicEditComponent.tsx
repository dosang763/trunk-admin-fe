import React, { useEffect } from "react";
import ComicUploadForm from "./ComicUploadForm";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { comicActions, comicAsyncActions } from "../features/content/comic/comicSlice";

const ComicEditComponent = () => {
  const router = useRouter();
  const { comicId } = router.query;
  const dispatch = useAppDispatch();
  const { comic } = useAppSelector((state) => state.comic);

  useEffect(() => {
    if (comicId) {
      dispatch(comicAsyncActions.getComicDetail(Number(comicId)));
    }
    return () => {
      dispatch(comicActions.clearComic());
    };
  }, [comicId, dispatch]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_1fr] pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Comics Managements {">"} Edit Comics
      </div>
      <ComicUploadForm comic={comic} />
    </div>
  );
};

export default ComicEditComponent;
