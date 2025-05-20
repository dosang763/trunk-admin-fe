import React, { useEffect } from "react";
import EpisodeUploadForm from "./EpisodeUploadForm";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { comicActions, comicAsyncActions } from "../features/content/comic/comicSlice";

const EpisodeEditComponent = () => {
  const router = useRouter();
  const { episodeId } = router.query;
  const dispatch = useAppDispatch();
  const { episode } = useAppSelector((state) => state.comic);

  useEffect(() => {
    if (episodeId) {
      dispatch(comicAsyncActions.getEpisodeDetail(Number(episodeId)));
    }
    return () => {
      dispatch(comicActions.clearEpisode());
    };
  }, [episodeId, dispatch]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_1fr] pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Comics Managements {">"} Episode List {">"} Edit
      </div>
      <EpisodeUploadForm isEdit episode={episode} />
    </div>
  );
};

export default EpisodeEditComponent;
