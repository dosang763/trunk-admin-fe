import { menuManagementAsyncActions } from "@/app/features/admin/menuManagementSlice";
import { comicActions } from "@/app/features/content/comic/comicSlice";
import { ImageType } from "@/app/constants/enumBE";
import { EXCLUSIVENESS } from "@/app/utils/enum";
import moment from "moment";
import React, { useCallback, useEffect, useMemo } from "react";
import { Controller, FormProvider, useForm, useWatch } from "react-hook-form";
import { authorAsyncActions } from "../../../features/content/author/authorSlice";
import { ComicItem } from "../../../features/content/comic/comicType";
import { getGenres } from "../../../features/content/genre/genreSlice";
import { useAppDispatch, useAppSelector } from "../../../hooks/common";
import { Button } from "../../bases/Button";
import AdultSelectField from "./field-controller/AdultSelectField";
import AuthorsField from "./field-controller/AuthorsField";
// import ClassificationField from "./field-controller/ClassificationField";
// import DayField from "./field-controller/DayField";
import DescriptionField from "./field-controller/DescriptionField";
import ExclusivenessField from "./field-controller/ExclusivenessField";
import ExpectedReleaseDateField from "./field-controller/ExpectedReleaseDateField";
import FifteenField from "./field-controller/FifteenField";
import GenresField from "./field-controller/GenresField";
import GenresField2 from "./field-controller/GenresField2";
import ImageField from "./field-controller/ImageField";
import LanguageField from "./field-controller/LanguageField";
import TitleField from "./field-controller/TitleField";
import AdultTypeSelectField from "./field-controller/AdultTypeSelectField";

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
  imagePcOriginal?: string;
  imagePcNonAdult?: string;
  imagePcNonAdultOriginal?: string;
  imageMobile: string;
  imageMobileOriginal?: string;
  imageMobileNonAdult?: string;
  imageMobileNonAdultOriginal?: string;
  imagePcSeventeen?: string;
  imagePcSeventeenOriginal?: string;
  imageMobileSeventeen?: string;
  imageMobileSeventeenOriginal?: string;
  mainBanner: string;
  mainBannerOriginal?: string;
  mainBannerNonAdult?: string;
  mainBannerNonAdultOriginal?: string;
  mainBannerSeventeen?: string;
  mainBannerSeventeenOriginal?: string;
  exclusiveness: EXCLUSIVENESS;
  isFifteen: boolean;
  adultImageType: string;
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
  imagePcOriginal: "",
  imagePcNonAdult: "",
  imagePcNonAdultOriginal: "",
  imageMobile: "",
  imageMobileOriginal: "",
  imageMobileNonAdult: "",
  imageMobileNonAdultOriginal: "",
  imagePcSeventeen: "",
  imagePcSeventeenOriginal: "",
  imageMobileSeventeen: "",
  imageMobileSeventeenOriginal: "",
  mainBanner: "",
  mainBannerOriginal: "",
  mainBannerNonAdult: "",
  mainBannerNonAdultOriginal: "",
  mainBannerSeventeen: "",
  mainBannerSeventeenOriginal: "",
  exclusiveness: EXCLUSIVENESS.SOLD_OUT,
  adultImageType: "19+",
};

const ComicUploadForm: React.FC<Props> = ({ comic, onSubmit, onCancel, isEdit }) => {
  const dispatch = useAppDispatch();
  const { isUploadingImagePC, isUploadingImageMobile } = useAppSelector((state) => state.comic);

  const methods = useForm<ComicForm>({
    defaultValues,
    mode: "onSubmit",
  });

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
    setValue,
    reset,
    trigger,
  } = methods;

  const imagePc = useWatch({ control, name: "imagePc" });
  const imagePcNonAdult = useWatch({ control, name: "imagePcNonAdult" });
  const imageMobile = useWatch({ control, name: "imageMobile" });
  const imageMobileNonAdult = useWatch({ control, name: "imageMobileNonAdult" });
  const imagePcSeventeen = useWatch({ control, name: "imagePcSeventeen" });
  const imagePcSeventeenOriginal = useWatch({ control, name: "imagePcSeventeenOriginal" });
  const imageMobileSeventeen = useWatch({ control, name: "imageMobileSeventeen" });
  const imageMobileSeventeenOriginal = useWatch({ control, name: "imageMobileSeventeenOriginal" });
  const mainBanner = useWatch({ control, name: "mainBanner" });
  const mainBannerNonAdult = useWatch({ control, name: "mainBannerNonAdult" });
  const mainBannerSeventeen = useWatch({ control, name: "mainBannerSeventeen" });
  const mainBannerSeventeenOriginal = useWatch({ control, name: "mainBannerSeventeenOriginal" });
  const isAdult = useWatch({ control, name: "isAdult" });

  const validateAdultImages = useCallback((value: any, values: ComicForm) => {
    if (value) return true;
    const s17 = !!values.imagePcSeventeen && !!values.imageMobileSeventeen;
    const s19 = !!values.imagePc && !!values.imageMobile;

    if (s17 || s19) return true;
    return "This field is required";
  }, []);

  const now = useMemo(() => moment(), []);

  const isExpiredRelease = useMemo(
    () => Boolean(comic && moment(comic.expectedReleaseDate).diff(now) < 0),
    [comic, now],
  );

  useEffect(() => {
    if (comic) {
      setValue("language", comic?.settingLanguage?.language || "");
      setValue("isAdult", comic?.isAdult === false ? 0 : 1);
      setValue("genreIds", comic?.contentGenres?.map((i) => i.genre?.id).filter(Boolean) || []);
      setValue("authorId", comic.author.id || null);
      setValue(
        "classificationIds",
        comic.settingClassification.map((i) => i.setting.id),
      );
      setValue(
        "dateIds",
        comic.settingDate.map((i) => i.setting.id),
      );
      setValue("title", comic.title);
      setValue("description", comic.description);
      setValue("expectedReleaseDate", moment(comic.expectedReleaseDate).format("YYYY-MM-DD HH:mm"));
      setValue("imagePc", comic.imagePc);
      setValue("imagePcOriginal", comic.imagePcOriginal || "");
      setValue("imagePcNonAdult", comic.imagePcNonAdult || "");
      setValue("imagePcNonAdultOriginal", comic.imagePcNonAdultOriginal || "");
      setValue("imageMobile", comic.imageMobile);
      setValue("imageMobileOriginal", comic.imageMobileOriginal || "");
      setValue("imageMobileNonAdult", comic.imageMobileNonAdult || "");
      setValue("imageMobileNonAdultOriginal", comic.imageMobileNonAdultOriginal || "");
      setValue("imagePcSeventeen", comic.imagePcSeventeen || "");
      setValue("imagePcSeventeenOriginal", comic.imagePcSeventeenOriginal || "");
      setValue("imageMobileSeventeen", comic.imageMobileSeventeen || "");
      setValue("imageMobileSeventeenOriginal", comic.imageMobileSeventeenOriginal || "");
      setValue("mainBanner", comic.mainBanner);
      setValue("mainBannerOriginal", comic.mainBannerOriginal || "");
      setValue("mainBannerNonAdult", comic.mainBannerNonAdult || "");
      setValue("mainBannerNonAdultOriginal", comic.mainBannerNonAdultOriginal || "");
      setValue("mainBannerSeventeen", comic.mainBannerSeventeen || "");
      setValue("mainBannerSeventeenOriginal", comic.mainBannerSeventeenOriginal || "");
      setValue("adultImageType", comic.adultImageType || "");

      setValue("exclusiveness", comic.exclusiveness);
      setValue("isFifteen", comic.isFifteen);
    }
    return () => {
      reset(defaultValues);
    };
  }, [comic, defaultValues, reset, setValue]);

  useEffect(() => {
    dispatch(getGenres({ type: "content" }));
    dispatch(authorAsyncActions.getAllAuthors());
    dispatch(menuManagementAsyncActions.fetLanguagesSupport());
  }, [dispatch]);

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <table className="border border-collapse border-[#171717]/30 w-full">
          <tbody>
            <tr className="border border-[#171717]/30">
              <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                Language
              </th>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <LanguageField name="language" control={control} />
              </td>
            </tr>
            <tr className="border border-[#171717]/30">
              <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                Exclusiveness
              </th>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <ExclusivenessField control={control} name="exclusiveness" />
              </td>
            </tr>
            <tr className="border border-[#171717]/30">
              <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                Adult / Non-adult
              </th>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <AdultSelectField control={control} name="isAdult" />
              </td>
            </tr>
            {isAdult === 0 ? (
              <>
                <tr className="border border-[#171717]/30">
                  <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                    15+
                  </th>
                  <td className="w-[75%] border border-[#171717]/30 p-4">
                    <FifteenField control={control} name="isFifteen" />
                  </td>
                </tr>
              </>
            ) : null}
            <tr className="border border-[#171717]/30">
              <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                Genres 1
              </th>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <Controller
                  name="genreIds"
                  control={control}
                  rules={{
                    required: "This field is required",
                    validate: (value) => {
                      return Array.isArray(value) && value.length > 0
                        ? true
                        : "This field is required";
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <div>
                      <GenresField
                        setValue={setValue}
                        control={control}
                        name="genreIds"
                        field={field}
                      />
                      {error && <p className="text-red-400 text-sm mt-1">{error.message}</p>}
                    </div>
                  )}
                />
              </td>
            </tr>
            <tr className="border border-[#171717]/30">
              <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                Genres 2
              </th>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <GenresField2 setValue={setValue} name="genreIds" control={control} />
              </td>
            </tr>
            <tr className="border border-[#171717]/30">
              <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                Authors
              </th>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <AuthorsField name="authorId" control={control} />
              </td>
            </tr>
            {/* <tr className="border border-[#171717]/30">
              <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                Classification
              </th>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <ClassificationField name="classificationIds" control={control} />
              </td>
            </tr>
            <tr className="border border-[#171717]/30">
              <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                Day
              </th>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <DayField name="dateIds" control={control} />
              </td>
            </tr> */}
            <tr className="border border-[#171717]/30">
              <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                Title
              </th>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <TitleField control={control} name="title" />
              </td>
            </tr>
            <tr className="border border-[#171717]/30">
              <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                {isExpiredRelease ? "Release Date" : "Expected Release Date"}
              </th>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <ExpectedReleaseDateField
                  control={control}
                  name="expectedReleaseDate"
                  expectedReleaseDate={useWatch({ control, name: "expectedReleaseDate" })}
                  disableEditWhenExpired={isEdit && isExpiredRelease}
                />
              </td>
            </tr>
            <tr className="border border-[#171717]/30">
              <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                Description
              </th>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <DescriptionField control={control} name="description" />
              </td>
            </tr>
            {/* // show adult type*/}
            {isAdult === 1 && (
              <tr className="border border-[#171717]/30">
                <th colSpan={3} className="border border-[#171717]/30 p-4 font-normal">
                  Adult Banner Image Type
                </th>
                <td className="w-[75%] border border-[#171717]/30 p-4">
                  <AdultTypeSelectField control={control} name="adultImageType" />
                </td>
              </tr>
            )}
            <tr className="border border-[#171717]/30">
              <th
                colSpan={2}
                rowSpan={3}
                className="w-[50px] items-center border border-[#171717]/30 text-center justify-center p-4 font-normal"
              >
                <div>Non Adult</div>
              </th>
              <td className="border border-[#171717]/30 p-4">
                <div className="flex flex-col text-center">
                  <span>Vertical Cover Image</span>
                  <span>(300 x 420)</span>
                </div>
              </td>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <ImageField
                  key="Image(PC)"
                  name="imagePcNonAdult"
                  control={control}
                  minWidth={300}
                  minHeight={420}
                  initImage={imagePcNonAdult}
                  onProgressUploading={(state) =>
                    dispatch(comicActions.setIsUploadingImagePC(state))
                  }
                  imageType={ImageType.VERTICAL_COVER}
                  originalImageName="imagePcNonAdultOriginal"
                />
              </td>
            </tr>
            <tr className="border border-[#171717]/30">
              <td className="border border-[#171717]/30 p-4">
                <div className="flex flex-col text-center">
                  <span>Square Cover Image</span>
                  <span>(440 x 352)</span>
                </div>
              </td>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <ImageField
                  key="Image(Mobile)"
                  name="imageMobileNonAdult"
                  control={control}
                  minWidth={440}
                  minHeight={352}
                  initImage={imageMobileNonAdult}
                  onProgressUploading={(state) =>
                    dispatch(comicActions.setIsUploadingImageMobile(state))
                  }
                  imageType={ImageType.SQUARE_COVER}
                  originalImageName="imageMobileNonAdultOriginal"
                />
              </td>
            </tr>
            <tr className="border border-[#171717]/30">
              <td className="border border-[#171717]/30 p-4">
                <div className="flex flex-col text-center">
                  <span>Main Banner</span>
                  <span>(800 x 400)</span>
                </div>
              </td>
              <td className="w-[75%] border border-[#171717]/30 p-4">
                <ImageField
                  required={false}
                  key="Main Banner"
                  name="mainBannerNonAdult"
                  control={control}
                  minWidth={800}
                  minHeight={400}
                  initImage={mainBannerNonAdult}
                  onProgressUploading={(state) =>
                    dispatch(comicActions.setIsUploadingImageMobile(state))
                  }
                  imageType={ImageType.MAIN_BANNER}
                  originalImageName="mainBannerNonAdultOriginal"
                />
              </td>
            </tr>
            {isAdult === 1 && (
              <>
                {/* // Adult 17.5*/}
                <tr className="border border-[#171717]/30">
                  <th
                    colSpan={2}
                    rowSpan={3}
                    className="w-[50px] items-center border border-[#171717]/30 text-center justify-center p-4 font-normal"
                  >
                    <div>Adult(17.5)</div>
                  </th>
                  <td className="border border-[#171717]/30 p-4">
                    <div className="flex flex-col text-center">
                      <span>Vertical Cover Image</span>
                      <span>(300 x 420)</span>
                    </div>
                  </td>
                  <td className="w-[75%] border border-[#171717]/30 p-4">
                    <ImageField
                      required={false}
                      key="Image(PC)"
                      name="imagePcSeventeen"
                      control={control}
                      minWidth={300}
                      minHeight={420}
                      initImage={imagePcSeventeen}
                      onProgressUploading={(state) =>
                        dispatch(comicActions.setIsUploadingImagePC(state))
                      }
                      imageType={ImageType.VERTICAL_COVER}
                      originalImageName="imagePcSeventeenOriginal"
                      customValidate={validateAdultImages}
                    />
                  </td>
                </tr>
                <tr className="border border-[#171717]/30">
                  <td className="border border-[#171717]/30 p-4">
                    <div className="flex flex-col text-center">
                      <span>Square Cover Image</span>
                      <span>(440 x 352)</span>
                    </div>
                  </td>
                  <td className="w-[75%] border border-[#171717]/30 p-4">
                    <ImageField
                      required={false}
                      key="Image(Mobile)"
                      name="imageMobileSeventeen"
                      control={control}
                      minWidth={440}
                      minHeight={352}
                      initImage={imageMobileSeventeen}
                      onProgressUploading={(state) =>
                        dispatch(comicActions.setIsUploadingImageMobile(state))
                      }
                      imageType={ImageType.SQUARE_COVER}
                      originalImageName="imageMobileSeventeenOriginal"
                      customValidate={validateAdultImages}
                    />
                  </td>
                </tr>
                <tr className="border border-[#171717]/30">
                  <td className="border border-[#171717]/30 p-4">
                    <div className="flex flex-col text-center">
                      <span>Main Banner</span>
                      <span>(800 x 400)</span>
                    </div>
                  </td>
                  <td className="w-[75%] border border-[#171717]/30 p-4">
                    <ImageField
                      required={false}
                      key="Main Banner"
                      name="mainBannerSeventeen"
                      control={control}
                      minWidth={800}
                      minHeight={400}
                      initImage={mainBannerSeventeen}
                      onProgressUploading={(state) =>
                        dispatch(comicActions.setIsUploadingImageMobile(state))
                      }
                      imageType={ImageType.MAIN_BANNER}
                      originalImageName="mainBannerSeventeenOriginal"
                    />
                  </td>
                </tr>
                {/* // Adult 19+*/}
                <tr className="border border-[#171717]/30">
                  <th
                    colSpan={2}
                    rowSpan={3}
                    className="w-[50px] items-center border border-[#171717]/30 text-center justify-center p-4 font-normal"
                  >
                    <div>Adult(19+)</div>
                  </th>
                  <td className="border border-[#171717]/30 p-4">
                    <div className="flex flex-col text-center">
                      <span>Vertical Cover Image</span>
                      <span>(300 x 420)</span>
                    </div>
                  </td>
                  <td className="w-[75%] border border-[#171717]/30 p-4">
                    <ImageField
                      required={false}
                      key="Image(PC)"
                      name="imagePc"
                      control={control}
                      minWidth={300}
                      minHeight={420}
                      initImage={imagePc}
                      onProgressUploading={(state) =>
                        dispatch(comicActions.setIsUploadingImagePC(state))
                      }
                      imageType={ImageType.VERTICAL_COVER}
                      originalImageName="imagePcOriginal"
                      customValidate={validateAdultImages}
                    />
                  </td>
                </tr>
                <tr className="border border-[#171717]/30">
                  <td className="border border-[#171717]/30 p-4">
                    <div className="flex flex-col text-center">
                      <span>Square Cover Image</span>
                      <span>(440 x 352)</span>
                    </div>
                  </td>
                  <td className="w-[75%] border border-[#171717]/30 p-4">
                    <ImageField
                      required={false}
                      key="Image(Mobile)"
                      name="imageMobile"
                      control={control}
                      minWidth={440}
                      minHeight={352}
                      initImage={imageMobile}
                      onProgressUploading={(state) =>
                        dispatch(comicActions.setIsUploadingImageMobile(state))
                      }
                      imageType={ImageType.SQUARE_COVER}
                      originalImageName="imageMobileOriginal"
                      customValidate={validateAdultImages}
                    />
                  </td>
                </tr>
                <tr className="border border-[#171717]/30">
                  <td className="border border-[#171717]/30 p-4">
                    <div className="flex flex-col text-center">
                      <span>Main Banner</span>
                      <span>(800 x 400)</span>
                    </div>
                  </td>
                  <td className="w-[75%] border border-[#171717]/30 p-4">
                    <ImageField
                      required={false}
                      key="Main Banner"
                      name="mainBanner"
                      control={control}
                      minWidth={800}
                      minHeight={400}
                      initImage={mainBanner}
                      onProgressUploading={(state) =>
                        dispatch(comicActions.setIsUploadingImageMobile(state))
                      }
                      imageType={ImageType.MAIN_BANNER}
                      originalImageName="mainBannerOriginal"
                    />
                  </td>
                </tr>
              </>
            )}
          </tbody>
        </table>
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
