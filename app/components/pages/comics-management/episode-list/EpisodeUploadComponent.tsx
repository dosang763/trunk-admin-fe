import React, { useCallback } from "react";
import EpisodeUploadForm from "./EpisodeUploadForm";
import { EpisodeForm, EpisodeRequest } from "@/app/features/content/comic/comicType";
import { useRouter } from "next/router";
import comicApi from "@/app/features/content/comic/comicApi";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import { removeEmptyElementFromObj } from "@/app/utils/utils";
import moment from "moment";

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
          images: transformFilter.images.map((item: string) => ({ path: item })),
          noneUserViewing: data.noneUserViewing,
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
      } catch (err) {
        // const type = err instanceof AxiosError ? err.response?.data?.type : undefined;
        // if (typeof type === "string") {
        //   switch (type) {
        //     case EpisodeManagementTypeError.TITLE_EXISTED: {
        //       setError("title", {
        //         message: "The title already exists in the comics",
        //       });
        //       return;
        //     }

        //     case EpisodeManagementTypeError.EPISODE_EXISTED: {
        //       setError("episodeNumber", {
        //         message: "The episode already exists in the comics",
        //       });
        //       return;
        //     }

        //     default:
        //       break;
        //   }
        // }

        dispatch(
          toastMessageActions.addToastMessage({
            title: "Upload Episode Failed",
            type: "danger",
          })
        );
      }
      // try {
      //   data.title = data.title.trim();
      //   setValue("title", data.title.trim());

      //   if (!data.title) {
      //     setError("title", {
      //       message: "The field is required",
      //     });
      //     return;
      //   }

      //   const transformFilter = removeEmptyElementFromObj({
      //     ...data,
      //     expectedReleaseDate: moment(data.expectedReleaseDate).utc().format(),
      //     amount: Number(data.amount),
      //   });
      //   const params: EpisodeRequest = {
      //     ...transformFilter,
      //     avatar: avatar,
      //     images: episodeImages.map((item) => item.path),
      //     imagesThumbnail: episodeImages.map((item) => item.thumbnailPath),
      //     episodeNumber: isEnableEpisodeString ? null : Number(data.episodeNumber),
      //     episodeString: isEnableEpisodeString ? data.episodeString : "",
      //     isDarkMode: data.isDarkMode === "0" ? false : true,
      //     isNonUserViewing: data.isNonUserViewing,
      //   };

      //   if (episode) {
      //     const res = await comicApi.updateEpisode({
      //       id: episode.id,
      //       body: params,
      //     });
      //     if (res.status === 200) {
      //       dispatch(
      //         toastMessageActions.addToastMessage({
      //           title: "Edit Episode Successfully!",
      //           type: "success",
      //         })
      //       );
      //       router.back();
      //     }
      //   } else {
      //     const res = await comicApi.createEpisode({
      //       webtoonComicsId: Number(comicId),
      //       body: params,
      //     });
      //     if (res.status === 201) {
      //       dispatch(
      //         toastMessageActions.addToastMessage({
      //           title: "Upload Episode Successfully!",
      //           type: "success",
      //         })
      //       );
      //       router.back();
      //     }
      //   }
      // } catch (err) {
      //   const type = err instanceof AxiosError ? err.response?.data?.type : undefined;
      //   if (typeof type === "string") {
      //     switch (type) {
      //       case EpisodeManagementTypeError.TITLE_EXISTED: {
      //         setError("title", {
      //           message: "The title already exists in the comics",
      //         });
      //         return;
      //       }

      //       case EpisodeManagementTypeError.EPISODE_EXISTED: {
      //         setError("episodeNumber", {
      //           message: "The episode already exists in the comics",
      //         });
      //         return;
      //       }

      //       default:
      //         break;
      //     }
      //   }

      //   dispatch(
      //     toastMessageActions.addToastMessage({
      //       title: "Upload Episode Failed",
      //       type: "danger",
      //     })
      //   );
      // }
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
