import React, { useEffect, useMemo } from "react";
import { FormProvider, useForm, useWatch, Controller } from "react-hook-form";
import { authorAsyncActions } from "../../../features/content/author/authorSlice";
import { ComicItem } from "../../../features/content/comic/comicType";
import { getGenres } from "../../../features/content/genre/genreSlice";
import { useAppDispatch, useAppSelector } from "../../../hooks/common";
import { Button } from "../../bases/Button";
import FormGrid from "../../commons/FormGrid";
import LanguageField from "./field-controller/LanguageField";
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
import { EXCLUSIVENESS } from "@/app/utils/enum";
import ExclusivenessField from "./field-controller/ExclusivenessField";
import FifteenField from "./field-controller/FifteenField";
import GenresField2 from "./field-controller/GenresField2";
import moment from "moment";
import { menuManagementAsyncActions } from "@/app/features/admin/menuManagementSlice";

interface Props {
  comic?: ComicItem;
  onSubmit: (data: ComicForm) => void;
  onCancel?: () => void;
  isEdit?: boolean;
}

export interface ComicForm {
  language: string;
  isAdult: number;
  title: string;
  description: string;
  genreIds: number[];
  authorId: number | null;
  classificationIds: number[];
  dateIds: number[];
  expectedReleaseDate: string;
  authorPaymentFormatId: number | null;
  imagePc: string;
  imageMobile: string;
  mainBanner: string;
  exclusiveness: EXCLUSIVENESS;
  isFifteen: boolean;
}

const defaultValues = {
  language: "en",
  isAdult: 1,
  title: "",
  description: "",
  genreIds: [],
  authorId: null,
  classificationIds: [],
  dateIds: [],
  expectedReleaseDate: "",
  authorPaymentFormatId: null,
  imagePc: "",
  imageMobile: "",
  mainBanner: "",
  exclusiveness: EXCLUSIVENESS.SOLD_OUT,
};

const ComicUploadForm: React.FC<Props> = ({ comic, onSubmit, onCancel, isEdit }) => {
  const dispatch = useAppDispatch();
  const { isUploadingImagePC, isUploadingImageMobile } = useAppSelector((state) => state.comic);

  const methods = useForm<ComicForm>({
    defaultValues,
    mode: "onChange",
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
  const mainBanner = useWatch({ control, name: "mainBanner" });
  const isAdult = useWatch({ control, name: "isAdult" });
  const now = useMemo(() => moment(), []);

  const isExpiredRelease = useMemo(
    () => Boolean(comic && moment(comic.expectedReleaseDate).diff(now) < 0),
    [comic, now]
  );

  useEffect(() => {
    if (comic) {
      setValue("language", comic?.settingLanguage?.language || "");
      setValue("isAdult", comic?.isAdult === false ? 0 : 1);
      setValue("isFifteen", comic.isFifteen);
      setValue("genreIds", comic?.contentGenres?.map((i) => i.genre?.id).filter(Boolean) || []);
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
      setValue("expectedReleaseDate", moment(comic.expectedReleaseDate).format("YYYY-MM-DD HH:mm"));
      setValue("imagePc", comic.imagePc);
      setValue("imageMobile", comic.imageMobile);
      setValue("mainBanner", comic.mainBanner);
      setValue("exclusiveness", comic.exclusiveness);
      setValue("mainBanner", comic.mainBanner);
      setValue("isFifteen", comic.isFifteen);
    }
    return () => {
      reset(defaultValues);
    };
  }, [comic, defaultValues, reset, setValue]);

  const rows = [
    <FormGrid.Column
      key="Language"
      title="Language"
      item={<LanguageField name="language" control={control} />}
    />,
    <FormGrid.Column
      key="Exclusiveness"
      title="Exclusiveness"
      item={<ExclusivenessField control={control} name="exclusiveness" />}
    />,
    <FormGrid.Column
      key="adult-non-adult"
      title="Adult / Non-adult"
      item={<AdultSelectField control={control} name="isAdult" />}
    />,
    ...(isAdult === 0
      ? [
          <FormGrid.Column
            key="fifteen"
            title="15+"
            item={<FifteenField control={control} name="isFifteen" />}
          />,
        ]
      : []),
    <FormGrid.Column
      key="Genres 1"
      title="Genres 1"
      item={
        <Controller
          name="genreIds"
          control={control}
          rules={{
            required: "This field is required",
            validate: (value) => {
              return Array.isArray(value) && value.length > 0 ? true : "This field is required";
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <div>
              <GenresField setValue={setValue} control={control} name="genreIds" field={field} />
              {error && <p className="text-red-400 text-sm mt-1">{error.message}</p>}
            </div>
          )}
        />
      }
    />,

    <FormGrid.Column
      key="Genres 2"
      title="Genres 2"
      item={<GenresField2 setValue={setValue} name="genreIds" control={control} />}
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
      item={
        <ExpectedReleaseDateField
          control={control}
          name="expectedReleaseDate"
          expectedReleaseDate={useWatch({ control, name: "expectedReleaseDate" })}
          disableEditWhenExpired={isEdit && isExpiredRelease}
        />
      }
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
          <span>Cover Image</span>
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
          <span>Cover Image</span>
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
    <FormGrid.Column
      key="Main Banner"
      title={
        <div className="flex flex-col">
          <span>Main Banner</span>
          <span>(800 x 400)</span>
        </div>
      }
      item={
        <ImageField
          required={false}
          key="Main Banner"
          name="mainBanner"
          control={control}
          minWidth={800}
          minHeight={400}
          initImage={mainBanner}
          onProgressUploading={(state) => dispatch(comicActions.setIsUploadingImageMobile(state))}
        />
      }
    />,
  ].filter((r) => r);

  useEffect(() => {
    dispatch(getGenres({ type: "content" }));
    dispatch(authorAsyncActions.getAllAuthors());
    dispatch(menuManagementAsyncActions.fetLanguagesSupport());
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
