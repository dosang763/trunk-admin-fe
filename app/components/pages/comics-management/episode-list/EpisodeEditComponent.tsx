import comicApi from "@/app/features/content/comic/comicApi";
import { TEpisodeEditRequest } from "@/app/features/content/comic/comicType";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { PAYMENT_TYPE } from "@/app/utils/enum";
import { naturalSort, removeEmptyElementFromObj } from "@/app/utils/utils";
import moment from "moment";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { comicActions, comicAsyncActions } from "../../../../features/content/comic/comicSlice";
import { useAppDispatch, useAppSelector } from "../../../../hooks/common";
import EpisodeUploadForm from "./EpisodeUploadForm";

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
          episodeNumber: Number(data.episodeNumber),
          images: naturalSort(transformFilter.images as string[]).map((item: string) => ({
            path: item,
          })),
          episodeString: data.episodeString,
          enableEpisodeString: data.enableEpisodeString,
          noneUserViewing: data.noneUserViewing,
          paymentAmount:
            transformFilter.paymentType === PAYMENT_TYPE.FREE ? null : Number(data.paymentAmount),
          thumbnail: transformFilter.thumbnail || "",
          thumbnailNonAdult: transformFilter.thumbnailNonAdult || "",
          thumbnailSeventeen: transformFilter.thumbnailSeventeen || "",
        },
      };
      await comicApi.updateEpisode(params);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Edit Episode Successfully!",
          type: "success",
        }),
      );
      router.back();
    } catch (err: any) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: err?.response?.data?.message || "Edit Episode Failed",
          type: "danger",
        }),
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
