import { ComicUploadRequest } from "@/app/features/content/comic/comicType";
import ComicUploadForm, { ComicForm } from "./ComicUploadForm";
import { useCallback } from "react";
import { useRouter } from "next/router";
import { AxiosError } from "axios";
import { ComicManagementTypeError } from "@/app/constants/constant";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { removeEmptyElementFromObj } from "@/app/utils/utils";
import comicApi from "@/app/features/content/comic/comicApi";
import moment from "moment";

const ComicsCreateComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { settingContentDate } = useAppSelector((state) => state.accessOnOffSetting);
  const { classifications } = useAppSelector((state) => state.comic);

  const onSubmit = useCallback(async (data: ComicForm) => {
    try {
      const params: ComicUploadRequest = removeEmptyElementFromObj({
        ...data,
        title: data.title.trim(),
        description: data.description.trim(),
        expectedReleaseDate: moment(data.expectedReleaseDate).utc().format(),
        classificationIds: classifications.map((item) => item.id), // hotfix - when delete classification, it will be empty
        dateIds: settingContentDate?.map((item) => item.id), // hotfix - when delete day, it will be empty
      });
      const res = await comicApi.createComic({
        ...params,
        isAdult: !!data.isAdult,
        isFifteen: !!data.isFifteen,
        exclusiveness: data.exclusiveness,
      });
      if (res.status === 201) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Upload Comic Successfully!",
            type: "success",
          })
        );
        router.back();
      }
    } catch (err: any) {
      const type = err instanceof AxiosError ? err.response?.data?.type : undefined;
      if (typeof type === "string") {
        switch (type) {
          case ComicManagementTypeError.EXISTED: {
            toastMessageActions.addToastMessage({
              title: "The title already exists in the system",
              type: "danger",
            });
            return;
          }
          default:
            break;
        }
      }
      dispatch(
        toastMessageActions.addToastMessage({
          title: err?.response?.data?.message || "Upload Comic Failed",
          type: "danger",
        })
      );
    }
  }, []);

  const handleNavigateToComicManagement = useCallback(() => {
    router.back();
  }, [router]);

  return <ComicUploadForm onCancel={handleNavigateToComicManagement} onSubmit={onSubmit} />;
};

export default ComicsCreateComponent;
