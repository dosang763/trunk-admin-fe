import React, { useCallback } from "react";
import EpisodeUploadForm from "./EpisodeUploadForm";
import { EpisodeForm, EpisodeRequest } from "@/app/features/content/comic/comicType";
import { useRouter } from "next/router";
import comicApi from "@/app/features/content/comic/comicApi";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import { naturalSort, removeEmptyElementFromObj } from "@/app/utils/utils";
import moment from "moment";
import { PAYMENT_TYPE } from "@/app/utils/enum";

const EpisodeUploadComponent = () => {
  const router = useRouter();
  const { comicId } = router.query;
  const dispatch = useAppDispatch();
  const onSubmit = useCallback(
    async (data: EpisodeForm) => {
      try {
        const transformFilter = removeEmptyElementFromObj({
          ...data,
          expectedReleaseDate: moment(data.expectedReleaseDate).utc().format(),
        });
        const params: EpisodeRequest = {
          ...transformFilter,
          contentId: Number(comicId),
          title: data.title.trim(),
          episodeNumber: Number(data.episodeNumber),
          images: naturalSort(transformFilter.images as string[]).map((item: string) => ({
            path: item,
          })),
          noneUserViewing: data.noneUserViewing,
          enableEpisodeString: data.enableEpisodeString,
          episodeString: data.episodeString,
          paymentAmount:
            transformFilter.paymentType === PAYMENT_TYPE.FREE ? null : Number(data.paymentAmount),

          thumbnail: transformFilter.thumbnail || "",
          thumbnailNonAdult: transformFilter.thumbnailNonAdult || "",
        };
        const res = await comicApi.createEpisode(params);
        if (res.status === 201) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Upload Episode Successfully!",
              type: "success",
            })
          );
          router.back();
        }
      } catch (err: any) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: err?.response?.data?.message || "Upload Episode Failed",
            type: "danger",
          })
        );
      }
    },
    [comicId]
  );

  return (
    <div className="grid grid-cols-none grid-rows-[80px_1fr] pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Comics Managements {">"} Episode List {">"} Upload
      </div>
      <EpisodeUploadForm onSubmit={onSubmit} />
    </div>
  );
};

export default EpisodeUploadComponent;
