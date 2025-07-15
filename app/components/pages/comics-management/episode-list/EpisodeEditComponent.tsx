import React, { useEffect } from "react";
import EpisodeUploadForm from "./EpisodeUploadForm";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "../../../../hooks/common";
import { comicActions, comicAsyncActions } from "../../../../features/content/comic/comicSlice";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { TEpisodeEditRequest } from "@/app/features/content/comic/comicType";
import moment from "moment";
import { removeEmptyElementFromObj } from "@/app/utils/utils";
import comicApi from "@/app/features/content/comic/comicApi";
import { PAYMENT_TYPE } from "@/app/utils/enum";
import { IImage } from "../field-controller/ImageUploadMultiField";

const EpisodeEditComponent = () => {
  const router = useRouter();
  const { comicId, episodeId } = router.query;
  const dispatch = useAppDispatch();
  const { episode } = useAppSelector((state) => state.comic);

  const handleUpdateEpisode = async (data: any) => {
    try {
      const transformFilter = removeEmptyElementFromObj({
        ...data,
        expectedReleaseDate: moment(data.expectedReleaseDate).utc().format(),
      });
      const params: TEpisodeEditRequest = {
        id: Number(episodeId),
        body: {
          ...transformFilter,
          contentId: Number(comicId),
          title: data.title.trim(),
          episodeNumber: !transformFilter.isEnableEpisodeString ? Number(data.episodeNumber) : null,
          images: (transformFilter.images as IImage[]).sort((a, b) => a.order - b.order),
          episodeString: transformFilter.isEnableEpisodeString ? data.episodeString : "",
          noneUserViewing: data.noneUserViewing,
          paymentAmount:
            transformFilter.paymentType === PAYMENT_TYPE.FREE ? null : Number(data.paymentAmount),
        },
      };
      await comicApi.updateEpisode(params);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Edit Episode Successfully!",
          type: "success",
        })
      );
      router.back();
    } catch (err) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Edit Episode Failed",
          type: "danger",
        })
      );
    }
  };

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
      <EpisodeUploadForm episode={episode} onSubmit={handleUpdateEpisode} isEdit />
    </div>
  );
};

export default EpisodeEditComponent;
