import moment from "moment";
import React, { useEffect, useMemo } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { authorAsyncActions } from "../../../features/content/author/authorSlice";
import { ComicItem } from "../../../features/content/comic/comicType";
import { getGenres } from "../../../features/content/genre/genreSlice";
import { useAppDispatch, useAppSelector } from "../../../hooks/common";
import { Button } from "../../bases/Button";
import FormGrid from "../../commons/FormGrid";
import LanguageField from "./field-controller/LanguageField";
import { languageManagementAsyncActions } from "@/app/features/admin/languageManagementSlice";
import GenresField from "./field-controller/GenresField";
import AuthorsField from "./field-controller/AuthorsField";
import ClassificationField from "./field-controller/ClassificationField";
import DayField from "./field-controller/DayField";
import TitleField from "./field-controller/TitleField";
import DescriptionField from "./field-controller/DescriptionField";
import ExpectedReleaseDateField from "./field-controller/ExpectedReleaseDateField";
import ImageField from "./field-controller/ImageField";
import { comicActions } from "@/app/features/content/comic/comicSlice";
import AdultSelectField from "./field-controller/AdultSelectField";

interface Props {
  comic?: ComicItem;
  onSubmit: (data: ComicForm) => void;
  onCancel?: () => void;
}

export interface ComicForm {
  languageId: number | null;
  isAdult: number;
  title: string;
  description: string;
  genreId: number | null;
  authorId: number | null;
  classificationIds: number[];
  dateIds: number[];
  expectedReleaseDate: string;
  authorPaymentFormatId: number | null;
  imagePc: string;
  imageMobile: string;
}

const defaultValues = {
  languageId: null,
  isAdult: 0,
  title: "",
  description: "",
  genreId: null,
  authorId: null,
  classificationIds: [],
  dateIds: [],
  expectedReleaseDate: "",
  authorPaymentFormatId: null,
  imagePc: "",
  imageMobile: "",
};

const ComicUploadForm: React.FC<Props> = ({ comic, onSubmit, onCancel }) => {
  const dispatch = useAppDispatch();
  const { isUploadingImagePC, isUploadingImageMobile } = useAppSelector((state) => state.comic);

  const methods = useForm<ComicForm>({
    defaultValues,
  });

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
    setValue,
    reset,
  } = methods;

  const imagePC = useWatch({ control, name: "imagePc" });
  const imageMobile = useWatch({ control, name: "imageMobile" });
  const now = useMemo(() => moment(), []);

  const isExpiredRelease = useMemo(
    () => Boolean(comic && moment(comic.expectedReleaseDate).diff(now) < 0),
    [comic, now]
  );

  useEffect(() => {
    if (comic) {
      setValue("languageId", comic.settingLanguage.setting.id || null);
      setValue("isAdult", !!comic.isAdult ? 1 : 0);
      setValue("genreId", comic?.genre?.id || null);
      setValue("authorId", comic.author.id || null);
      setValue(
        "classificationIds",
        comic.settingClassification.map((i) => i.setting.id)
      );
      setValue(
        "dateIds",
        comic.settingDate.map((i) => i.setting.id)
      );
      setValue("title", comic.title);
      setValue("description", comic.description);
      setValue("expectedReleaseDate", comic.expectedReleaseDate);
      setValue("imagePc", comic.imagePc);
      setValue("imageMobile", comic.imageMobile);
    }
    return () => {
      reset(defaultValues);
    };
  }, [comic, defaultValues, reset, setValue]);

  const rows = [
    <FormGrid.Column
      key="Language"
      title="Language"
      item={<LanguageField name="languageId" control={control} />}
    />,
    <FormGrid.Column
      key="adult-non-adult"
      title="Adult / Non-adult"
      item={<AdultSelectField control={control} name="isAdult" />}
    />,
    <FormGrid.Column
      key="Genres"
      title="Genres"
      item={<GenresField control={control} name="genreId" />}
    />,
    <FormGrid.Column
      key="Authors"
      title="Authors"
      item={<AuthorsField name="authorId" control={control} />}
    />,
    <FormGrid.Column
      key="Classification"
      title="Classification"
      item={<ClassificationField name="classificationIds" control={control} />}
    />,
    <FormGrid.Column key="Day" title="Day" item={<DayField name="dateIds" control={control} />} />,
    <FormGrid.Column
      key="Title"
      title="Title"
      item={<TitleField control={control} name="title" />}
    />,
    <FormGrid.Column
      key="Description"
      title="Description"
      item={<DescriptionField control={control} name="description" />}
    />,
    <FormGrid.Column
      key="Expected Release Date"
      title={isExpiredRelease ? "Release Date" : "Expected Release Date"}
      item={<ExpectedReleaseDateField control={control} name="expectedReleaseDate" />}
    />,
    // <FormGrid.Column
    //   key="Author Payment Format"
    //   title="Author Payment Format"
    //   item={
    //     <PaymentFormatField control={control} name="authorPaymentFormatId" getValues={getValues} />
    //   }
    // />,
    <FormGrid.Column
      key="Image(PC)"
      title={
        <div className="flex flex-col">
          <span>Image(PC)</span>
          <span>(840 x 1200)</span>
        </div>
      }
      item={
        <ImageField
          key="Image(PC)"
          name="imagePc"
          control={control}
          minWidth={840}
          minHeight={1200}
          initImage={imagePC}
          onProgressUploading={(state) => dispatch(comicActions.setIsUploadingImagePC(state))}
        />
      }
    />,
    <FormGrid.Column
      key="Image(Mobile)"
      title={
        <div className="flex flex-col">
          <span>Image(Mobile)</span>
          <span>(840 x 760)</span>
        </div>
      }
      item={
        <ImageField
          key="Image(Mobile)"
          name="imageMobile"
          control={control}
          minWidth={840}
          minHeight={760}
          initImage={imageMobile}
          onProgressUploading={(state) => dispatch(comicActions.setIsUploadingImageMobile(state))}
        />
      }
    />,
  ].filter((r) => r);

  useEffect(() => {
    dispatch(getGenres());
    dispatch(authorAsyncActions.getAllAuthors());
    dispatch(languageManagementAsyncActions.fetchLanguageManagement());
  }, [dispatch]);

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FormGrid rows={rows} />
        <div className="flex justify-center gap-8 mt-10">
          <Button type="button" className="btn btn-md btn-primary w-[200px]" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="submit"
            className="btn btn-md btn-green-primary w-[200px]"
            disabled={isUploadingImagePC || isUploadingImageMobile || isSubmitting}
          >
            Confirm
          </Button>
        </div>
      </form>
    </FormProvider>
  );
};

export default ComicUploadForm;
