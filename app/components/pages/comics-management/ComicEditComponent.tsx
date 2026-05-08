import React, { useCallback, useEffect } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "../../../hooks/common";
import { comicActions, comicAsyncActions } from "../../../features/content/comic/comicSlice";
import ComicUploadForm, { ComicForm } from "./ComicUploadForm";
import comicApi from "@/app/features/content/comic/comicApi";
import { AxiosError } from "axios";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import moment from "moment";

const ComicEditComponent = () => {
  const router = useRouter();
  const { comicId } = router.query;
  const dispatch = useAppDispatch();
  const { comic } = useAppSelector((state) => state.comic);
  const { settingContentDate } = useAppSelector((state) => state.accessOnOffSetting);
  const { classifications } = useAppSelector((state) => state.comic);

  const handleUpdateComic = useCallback(
    async (data: ComicForm) => {
      try {
        await comicApi.updateComic({
          id: Number(comicId),
          body: {
            ...data,
            expectedReleaseDate: moment(data.expectedReleaseDate).utc().format(),
            isAdult: !!data.isAdult,
            isFifteen: !!data.isFifteen,
            exclusiveness: data.exclusiveness,
            classificationIds: classifications.map((item) => item.id), // hotfix - when delete classification, it will be empty
            dateIds: settingContentDate?.map((item) => item.id), // hotfix - when delete day, it will be empty
          } as any,
        });
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Upload Comic Successfully!",
            type: "success",
          })
        );
        router.back();
      } catch (err) {
        const messages = err instanceof AxiosError ? err.response?.data : undefined;
        console.log(messages);
        dispatch(
          toastMessageActions.addToastMessage({
            title: messages?.message || "Update Comic Failed",
            type: "danger",
          })
        );
      }
    },
    [comicId, dispatch, toastMessageActions]
  );

  useEffect(() => {
    if (comicId) {
      dispatch(comicAsyncActions.getComicDetail(Number(comicId)));
    }
    return () => {
      dispatch(comicActions.clearComic());
    };
  }, [comicId, dispatch]);

  const handleCancel = useCallback(() => {
    router.push("/contents/comics-management");
  }, [router]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_1fr] pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Comics Managements {">"} Edit Comics
      </div>
      <ComicUploadForm comic={comic} onSubmit={handleUpdateComic} onCancel={handleCancel} isEdit />
    </div>
  );
};

export default ComicEditComponent;
