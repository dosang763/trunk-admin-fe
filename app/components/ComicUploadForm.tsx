import { AxiosError } from "axios";
import cn from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ComicManagementTypeError } from "../constants/constant";
import authorApi from "../features/content/author/authorApi";
import { getAuthors } from "../features/content/author/authorSlice";
import { AuthorParams } from "../features/content/author/authorType";
import comicApi from "../features/content/comic/comicApi";
import {
  ComicItem,
  ComicUploadRequest,
  EWebtoonComicsClassification,
  EWebtoonComicsDay,
  EWebtoonComicsPaymentFormat,
} from "../features/content/comic/comicType";
import { getGenres } from "../features/content/genre/genreSlice";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import { UploadInput } from "./bases/UploadInput";
import FormGrid from "./commons/FormGrid";
import OpenFolderIcon from "./icons/OpenFolderIcon";
import LoadingIcon from "./icons/LoadingIcon";
import { EEventPartnerSite } from "../features/event/eventListSlice";
import { base64EncodingUrl } from "./EventFormComponent";
import { TOKEN_TYPE } from "../classes/Character";
import { FileService } from "../API/FileService";

interface Props {
  comic?: ComicItem;
}

export interface ComicForm {
  landingSite: EEventPartnerSite;
  authorName: string;
  contentsCode: string;
  link: string;
  webtoonGenresId: string;
  webtoonAuthorsId: string;
  classification: string[];
  day: string[];
  title: string;
  description: string;
  expectedReleaseDate: string;
  paymentType: TOKEN_TYPE;
  paymentFormat: string;
  rs: string;
  mg: string;
  imagePc: string;
  imageMobile: string;
  imagePcThumbnail: string;
  imageMobileThumbnail: string;
}

interface IAuthor {
  label: string;
  value: string;
}

const IMAGE_PATH = process.env.NEXT_PUBLIC_IMAGE_SERVER;

const classificationOptions = [
  { label: "Daily", value: EWebtoonComicsClassification.DAILY },
  { label: "New", value: EWebtoonComicsClassification.NEW },
  { label: "Popular", value: EWebtoonComicsClassification.POPULAR },
  { label: "Completed", value: EWebtoonComicsClassification.COMPLETED },
];
const dayOptions = [
  { label: "Mon", value: EWebtoonComicsDay.MON },
  { label: "Tue", value: EWebtoonComicsDay.TUE },
  { label: "Wed", value: EWebtoonComicsDay.WED },
  { label: "Thu", value: EWebtoonComicsDay.THU },
  { label: "Fri", value: EWebtoonComicsDay.FRI },
  { label: "Sat", value: EWebtoonComicsDay.SAT },
  { label: "Sun", value: EWebtoonComicsDay.SUN },
];

const ComicUploadForm: React.FC<Props> = ({ comic }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { genres } = useAppSelector((state) => state.genre);
  const { searchFilter } = useAppSelector((state) => state.author);
  const [classification, setClassification] = useState<string[]>([]);
  const [day, setDay] = useState<string[]>([]);
  const [authors, setAuthors] = useState<IAuthor[]>([]);
  const [linkRaw, setLinkRaw] = useState("");
  const [linkEncode, setLinkEncode] = useState("");
  const [imagePC, setImagePC] = useState({
    path: "",
    thumbnail: "",
  });
  const [imageMobile, setImageMobile] = useState({
    path: "",
    thumbnail: "",
  });
  const [isEditExpiredRelease, setIsEditExpiredRelease] = useState<boolean>(false);

  const [isUploadingImage1, setUploadingImage1] = useState<boolean>(false);
  const [isUploadingImage2, setUploadingImage2] = useState<boolean>(false);

  const defaultValues = useMemo(
    () => ({
      landingSite: EEventPartnerSite.TOOTHREE,
      authorName: "",
      contentsCode: "",
      link: "",
      webtoonGenresId: "",
      webtoonAuthorsId: "",
      title: "",
      description: "",
      expectedReleaseDate: "",
      paymentType: TOKEN_TYPE.EP,
      paymentFormat: EWebtoonComicsPaymentFormat.NONE,
      rs: "",
      mg: "",
      imagePc: "",
      imageMobile: "",
      imagePcThumbnail: "",
      imageMobileThumbnail: "",
    }),
    [],
  );

  const genreOptions = useMemo(() => {
    return genres.map((genre) => ({
      label: genre.title,
      value: String(genre.id),
    }));
  }, [genres]);

  const landingSiteOptions = [
    {
      label: "TOO3",
      value: EEventPartnerSite.TOOTHREE,
    },
    {
      label: "Toomics",
      value: EEventPartnerSite.TOOMICS,
    },
  ];

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    clearErrors,
    setError,
    getValues,
    reset,
  } = useForm<ComicForm>({
    defaultValues,
  });

  const rsStat = watch(EWebtoonComicsPaymentFormat.RS);
  const mgStat = watch(EWebtoonComicsPaymentFormat.MG);

  const now = useMemo(() => moment(), []);

  const isExpiredRelease = useMemo(
    () => Boolean(comic && moment(comic.expectedReleaseDate).diff(now) < 0),
    [comic, now],
  );

  const fetchAuthors = useCallback(async () => {
    try {
      const res = await authorApi.getAllAuthors({});

      const resAuthors = res.data.map((author) => ({
        label: author.name,
        value: String(author.id),
      }));

      setAuthors(resAuthors);
    } catch (e) {
      return null;
    }
  }, []);

  useEffect(() => {
    fetchAuthors();
  }, [fetchAuthors]);

  const transformSearchFilter = useCallback(() => {
    const transformFilter: AuthorParams = {
      ...searchFilter,
    };
    const removeEmtptyObject = removeEmptyElementFromObj(transformFilter);
    return removeEmtptyObject;
  }, [searchFilter]);

  const handleChangeClassification = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      clearErrors("classification");
      if (classification.includes(value)) {
        setClassification((prev) => prev.filter((item) => item !== value));
      } else {
        setClassification((prev) => [...prev, value]);
      }
    },
    [classification, clearErrors],
  );

  const handleChangeDay = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      clearErrors("day");
      if (day.includes(value)) {
        setDay((prev) => prev.filter((item) => item !== value));
      } else {
        setDay((prev) => [...prev, value]);
      }
    },
    [day, clearErrors],
  );

  const handleChangePaymentFormatStat = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement>,
      key: EWebtoonComicsPaymentFormat.RS | EWebtoonComicsPaymentFormat.MG,
    ) => {
      setValue(key, e.target.value);
      clearErrors("paymentFormat");
    },
    [clearErrors, setValue],
  );

  const handleChangeImage = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>, key: "pc" | "mobile") => {
      if (!e.target.files) return;
      const file = e.target.files[0];
      clearErrors(key === "pc" ? "imagePc" : "imageMobile");

      try {
        if (key === "pc") {
          setUploadingImage1(true);
        } else {
          setUploadingImage2(true);
        }

        const res = await FileService.uploadImage({
          folder: "webtoon",
          file,
        });

        if (key === "pc") {
          setImagePC({
            path: `${IMAGE_PATH}/${res.data.path}`,
            thumbnail: `${IMAGE_PATH}/${res.data.thumbnailPath}`,
          });
        } else {
          setImageMobile({
            path: `${IMAGE_PATH}/${res.data.path}`,
            thumbnail: `${IMAGE_PATH}/${res.data.thumbnailPath}`,
          });
        }
      } catch (e) {
        return null;
      } finally {
        if (key === "pc") {
          setUploadingImage1(false);
        } else {
          setUploadingImage2(false);
        }
      }
    },
    [clearErrors],
  );

  const handleDeleteImage = useCallback((key: "pc" | "mobile") => {
    if (key === "pc") {
      setImagePC({
        path: "",
        thumbnail: "",
      });
    } else {
      setImageMobile({
        path: "",
        thumbnail: "",
      });
    }
  }, []);

  const handleChangePaymentFormat = useCallback(() => {
    clearErrors("paymentFormat");
    setValue(EWebtoonComicsPaymentFormat.RS, "");
    setValue(EWebtoonComicsPaymentFormat.MG, "");
  }, [clearErrors, setValue]);

  useEffect(() => {
    if (comic) {
      setValue("landingSite", comic.landingSite);
      setValue("authorName", comic.authorName || "");
      setValue("contentsCode", comic.contentsCode || "");
      setValue("link", comic.link || "");
      setValue("webtoonGenresId", String(comic.webtoonGenresId));
      setValue("webtoonAuthorsId", String(comic.webtoonAuthorsId) || "");
      setClassification(comic.classification);
      setDay(comic.day);
      setValue("title", comic.title);
      setValue("description", comic.description || "");
      setValue("expectedReleaseDate", moment(comic.expectedReleaseDate).format("YYYY-MM-DD HH:mm"));
      setValue("paymentType", comic.paymentType || TOKEN_TYPE.EP);
      setValue("paymentFormat", comic.paymentFormat || EWebtoonComicsPaymentFormat.NONE);
      setValue(EWebtoonComicsPaymentFormat.RS, String(Number(comic.rs)));
      setValue(EWebtoonComicsPaymentFormat.MG, String(Number(comic.mg)));
      setImagePC({
        path: comic.imagePc,
        thumbnail: comic.imagePcThumbnail,
      });
      setImageMobile({
        path: comic.imageMobile,
        thumbnail: comic.imageMobileThumbnail,
      });
    }
    return () => {
      reset(defaultValues);
    };
  }, [comic, defaultValues, reset, setValue]);

  const rows = [
    <FormGrid.Column
      key="Landing Site"
      title="Landing Site"
      item={
        <Controller
          name="landingSite"
          control={control}
          rules={{ required: "The field is required" }}
          render={({ field }) => (
            <>
              <SelectBox
                {...field}
                options={landingSiteOptions}
                customClassName="text-[14px] w-[200px]"
                placeholder="Landing Site"
                defaultValue={field.value}
              />
              {errors.landingSite && <p className="text-red-400">{errors.landingSite.message}</p>}
            </>
          )}
        />
      }
    />,
    <FormGrid.Column
      key="Genres"
      title="Genres"
      item={
        <Controller
          name="webtoonGenresId"
          control={control}
          rules={{ required: "The field is required" }}
          render={({ field }) => (
            <>
              <SelectBox
                {...field}
                options={genreOptions}
                customClassName="text-[14px] w-[200px]"
                placeholder="Genres"
                defaultValue={field.value}
              />
              {errors.webtoonGenresId && (
                <p className="text-red-400">{errors.webtoonGenresId.message}</p>
              )}
            </>
          )}
        />
      }
    />,
    watch("landingSite") === EEventPartnerSite.TOOTHREE && (
      <FormGrid.Column
        key="Authors"
        title="Authors"
        item={
          <Controller
            name="webtoonAuthorsId"
            control={control}
            rules={{
              validate: {
                required: () => {
                  if (
                    getValues("landingSite") === EEventPartnerSite.TOOTHREE &&
                    !getValues("webtoonAuthorsId")
                  )
                    return "The field is required";
                },
              },
            }}
            render={({ field }) => (
              <>
                <>
                  <SelectBox
                    {...field}
                    options={authors}
                    customClassName="text-[14px] w-[200px]"
                    placeholder="Authors"
                    defaultValue={field.value}
                  />
                  {errors.webtoonAuthorsId && (
                    <p className="text-red-400">{errors.webtoonAuthorsId.message}</p>
                  )}
                </>
              </>
            )}
          />
        }
      />
    ),
    <FormGrid.Column
      key="Classification"
      title="Classification"
      item={
        <Controller
          name="classification"
          control={control}
          rules={{
            validate: {
              required: () => {
                if (classification.length <= 0) return "The field is required";
              },
            },
          }}
          render={({ field }) => (
            <>
              <div className="flex items-center gap-10">
                {classificationOptions.map((item, index) => (
                  <div className="flex items-center gap-2" key={index}>
                    <Input
                      id={item.label}
                      {...field}
                      type="checkbox"
                      value={item.value}
                      checked={classification.includes(item.value)}
                      onChange={handleChangeClassification}
                      className="w-5 h-5 cursor-pointer"
                    />
                    <label htmlFor={item.label} className="cursor-pointer">
                      {item.label}
                    </label>
                  </div>
                ))}
              </div>
              {errors.classification && (
                <p className="text-red-400">{errors.classification.message}</p>
              )}
            </>
          )}
        />
      }
    />,
    <FormGrid.Column
      key="Day"
      title="Day"
      item={
        <Controller
          name="day"
          control={control}
          rules={{
            validate: {
              required: () => {
                if (day.length <= 0) return "The field is required";
              },
            },
          }}
          render={({ field }) => (
            <>
              <div className="flex items-center gap-10">
                {dayOptions.map((item, index) => (
                  <div className="flex items-center gap-2" key={index}>
                    <Input
                      id={item.label}
                      {...field}
                      type="checkbox"
                      value={item.value}
                      checked={day.includes(item.value)}
                      onChange={handleChangeDay}
                      className="w-5 h-5 cursor-pointer"
                    />
                    <label htmlFor={item.label} className="cursor-pointer">
                      {item.label}
                    </label>
                  </div>
                ))}
              </div>
              {errors.day && <p className="text-red-400">{errors.day.message}</p>}
            </>
          )}
        />
      }
    />,
    <FormGrid.Column
      key="Title"
      title="Title"
      item={
        <Controller
          name="title"
          control={control}
          rules={{ required: "The field is required" }}
          render={({ field }) => (
            <>
              <Input
                {...field}
                className={cn("input-border input-sm w-1/2", errors.title && "!border-red-400")}
              />
              {errors.title && <p className="text-red-400">{errors.title.message}</p>}
            </>
          )}
        />
      }
    />,
    watch("landingSite") === EEventPartnerSite.TOOMICS && (
      <FormGrid.Column
        key="Authors Name"
        title="Authors"
        item={
          <Controller
            name="authorName"
            control={control}
            rules={{
              validate: {
                required: () => {
                  if (
                    getValues("landingSite") === EEventPartnerSite.TOOMICS &&
                    !getValues("authorName")
                  )
                    return "The field is required";
                },
              },
            }}
            render={({ field }) => (
              <>
                <Input
                  {...field}
                  className={cn(
                    "input-border input-sm w-1/2",
                    errors.authorName && "!border-red-400",
                  )}
                />
                {errors.authorName && <p className="text-red-400">{errors.authorName.message}</p>}
              </>
            )}
          />
        }
      />
    ),
    watch("landingSite") === EEventPartnerSite.TOOMICS && (
      <FormGrid.Column
        key="Contents Code"
        title="Contents Code"
        item={
          <Controller
            name="contentsCode"
            control={control}
            rules={{
              validate: {
                required: () => {
                  if (
                    getValues("landingSite") === EEventPartnerSite.TOOMICS &&
                    !getValues("contentsCode")
                  )
                    return "The field is required";
                },
              },
            }}
            render={({ field }) => (
              <>
                <Input
                  {...field}
                  className={cn(
                    "input-border input-sm w-1/2",
                    errors.contentsCode && "!border-red-400",
                  )}
                />
                {errors.contentsCode && (
                  <p className="text-red-400">{errors.contentsCode.message}</p>
                )}
              </>
            )}
          />
        }
      />
    ),
    watch("landingSite") === EEventPartnerSite.TOOMICS && (
      <FormGrid.Column
        key="Partner Link"
        title="Partner Link"
        item={
          <Controller
            name="link"
            control={control}
            rules={{
              validate: {
                required: () => {
                  if (getValues("landingSite") === EEventPartnerSite.TOOMICS && !getValues("link"))
                    return "The field is required";
                },
              },
            }}
            render={({ field }) => (
              <>
                <div className="flex flex-row gap-2">
                  <div className="basis-5/12">
                    <Input
                      value={linkRaw}
                      type="text"
                      onChange={(e) => setLinkRaw(e.target.value)}
                      placeholder="Partner Link"
                      className="input-md input-border w-full"
                    />
                  </div>
                  <div className="basis-1/12 flex justify-center">
                    <Button
                      type="button"
                      onClick={() => setLinkEncode(base64EncodingUrl(linkRaw))}
                      className="mt-1 btn btn-primary btn-md w-full"
                    >
                      Encoding
                    </Button>
                  </div>
                  <div className="basis-5/12">
                    <Input
                      value={linkEncode}
                      type="text"
                      placeholder="Partner Link Encoding"
                      className="input-md input-border w-full"
                      disabled
                    />
                  </div>
                  <div className="basis-1/12">
                    <Button
                      type="button"
                      onClick={() => {
                        if (!linkEncode) return;
                        setValue(
                          "link",
                          process.env.NEXT_PUBLIC_TOOMICS_LOGIN_POPUP_URL + linkEncode,
                        );
                      }}
                      className="mt-1 btn btn-green-primary btn-md w-full"
                    >
                      Apply
                    </Button>
                  </div>
                </div>
                <div className="flex flex-col mt-2">
                  <Input
                    value={getValues("link")}
                    type="text"
                    placeholder="Partner Link Complete"
                    className={cn("input-md input-border w-full")}
                    disabled
                  />
                  {errors.link && <p className="text-red-400">{errors.link.message}</p>}
                </div>
              </>
            )}
          />
        }
      />
    ),
    watch("landingSite") === EEventPartnerSite.TOOTHREE && (
      <FormGrid.Column
        key="Description"
        title="Description"
        item={
          <Controller
            name="description"
            control={control}
            rules={{
              validate: {
                required: () => {
                  if (
                    getValues("landingSite") === EEventPartnerSite.TOOTHREE &&
                    !getValues("description")
                  )
                    return "The field is required";
                },
              },
            }}
            render={({ field }) => (
              <>
                <textarea
                  {...field}
                  className={cn(
                    "input-border w-4/5 h-[175px] p-3 rounded-xl",
                    errors.description && "!border-red-400",
                  )}
                />
                {errors.description && <p className="text-red-400">{errors.description.message}</p>}
              </>
            )}
          />
        }
      />
    ),
    watch("landingSite") === EEventPartnerSite.TOOTHREE && (
      <FormGrid.Column
        key="Expected Release Date"
        title={isExpiredRelease ? "Release Date" : "Expected Release Date"}
        item={
          <Controller
            name="expectedReleaseDate"
            control={control}
            rules={{
              validate: {
                required: () => {
                  if (
                    getValues("landingSite") === EEventPartnerSite.TOOTHREE &&
                    !getValues("expectedReleaseDate")
                  )
                    return "The field is required";
                },
              },
            }}
            render={({ field }) => (
              <div className="flex items-center gap-3">
                <div>
                  <Input
                    {...field}
                    type="datetime-local"
                    min={now.format("YYYY-MM-DD HH:mm")}
                    className={cn(
                      "input-border input-sm w-full",
                      errors.expectedReleaseDate && "!border-red-400",
                    )}
                    disabled={isExpiredRelease && !isEditExpiredRelease}
                  />
                  {errors.expectedReleaseDate && (
                    <p className="text-red-400">{errors.expectedReleaseDate.message}</p>
                  )}
                </div>
                <div>
                  {isExpiredRelease && (
                    <Button
                      type="button"
                      className="btn btn-md btn-third"
                      onClick={() => {
                        if (isExpiredRelease && isEditExpiredRelease) {
                          setValue(
                            "expectedReleaseDate",
                            moment(comic?.expectedReleaseDate).format("YYYY-MM-DD HH:mm"),
                          );
                        }

                        setIsEditExpiredRelease((pre) => !pre);
                      }}
                    >
                      Edit
                    </Button>
                  )}
                </div>
              </div>
            )}
          />
        }
      />
    ),
    watch("landingSite") === EEventPartnerSite.TOOTHREE && (
      <FormGrid.Column
        key="Author Payment Format"
        title="Author Payment Format"
        item={
          <Controller
            name="paymentFormat"
            control={control}
            rules={{
              validate: {
                required: (value) => {
                  const rs = getValues(EWebtoonComicsPaymentFormat.RS);
                  const mg = getValues(EWebtoonComicsPaymentFormat.MG);

                  switch (value) {
                    case EWebtoonComicsPaymentFormat.RS: {
                      if (!rs.length) return "The field is required";
                      if (!Number(rs)) return "Amount must be greater than 0";

                      return;
                    }

                    case EWebtoonComicsPaymentFormat.MG: {
                      if (!mg.length) return "The field is required";
                      if (!Number(mg)) return "Amount must be greater than 0";

                      return;
                    }

                    case EWebtoonComicsPaymentFormat.RS_MG: {
                      if (!rs.length || !mg.length) return "The field is required";
                      if (!Number(rs) || !Number(mg)) return "Amount must be greater than 0";

                      return;
                    }

                    default:
                      break;
                  }
                },
              },
            }}
            render={({ field: { onChange, ...field } }) => (
              <>
                <div className="flex items-center gap-10">
                  <div className="flex items-center gap-2">
                    <Input
                      id={EWebtoonComicsPaymentFormat.NONE}
                      {...field}
                      onChange={(e) => {
                        onChange(e);
                        handleChangePaymentFormat();
                      }}
                      type="radio"
                      value={EWebtoonComicsPaymentFormat.NONE}
                      checked={field.value === EWebtoonComicsPaymentFormat.NONE}
                      className="w-5 h-5 cursor-pointer"
                    />
                    <label htmlFor={EWebtoonComicsPaymentFormat.NONE} className="cursor-pointer">
                      None
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <Input
                      id={EWebtoonComicsPaymentFormat.RS}
                      {...field}
                      onChange={(e) => {
                        onChange(e);
                        handleChangePaymentFormat();
                      }}
                      type="radio"
                      value={EWebtoonComicsPaymentFormat.RS}
                      checked={field.value === EWebtoonComicsPaymentFormat.RS}
                      className="w-5 h-5 cursor-pointer"
                    />
                    <label htmlFor={EWebtoonComicsPaymentFormat.RS} className="cursor-pointer">
                      RS
                    </label>
                    <Input
                      className="input-border rounded w-12 px-2"
                      disabled={field.value !== EWebtoonComicsPaymentFormat.RS}
                      value={field.value === EWebtoonComicsPaymentFormat.RS ? rsStat : ""}
                      onChange={(e) =>
                        handleChangePaymentFormatStat(e, EWebtoonComicsPaymentFormat.RS)
                      }
                      onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
                    />
                    %
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      id={EWebtoonComicsPaymentFormat.MG}
                      {...field}
                      onChange={(e) => {
                        onChange(e);
                        handleChangePaymentFormat();
                      }}
                      type="radio"
                      value={EWebtoonComicsPaymentFormat.MG}
                      checked={field.value === EWebtoonComicsPaymentFormat.MG}
                      className="w-5 h-5 cursor-pointer"
                    />
                    <label htmlFor={EWebtoonComicsPaymentFormat.MG} className="cursor-pointer">
                      MG
                    </label>
                    <Input
                      className="input-border rounded w-12 px-2"
                      disabled={field.value !== EWebtoonComicsPaymentFormat.MG}
                      value={field.value === EWebtoonComicsPaymentFormat.MG ? mgStat : ""}
                      onChange={(e) =>
                        handleChangePaymentFormatStat(e, EWebtoonComicsPaymentFormat.MG)
                      }
                      onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      id={EWebtoonComicsPaymentFormat.RS_MG}
                      {...field}
                      onChange={(e) => {
                        onChange(e);
                        handleChangePaymentFormat();
                      }}
                      type="radio"
                      value={EWebtoonComicsPaymentFormat.RS_MG}
                      checked={field.value === EWebtoonComicsPaymentFormat.RS_MG}
                      className="w-5 h-5 cursor-pointer"
                    />
                    <label htmlFor={EWebtoonComicsPaymentFormat.RS_MG} className="cursor-pointer">
                      MG + RS
                    </label>
                    <div className="flex items-center gap-1">
                      <Input
                        className="input-border rounded w-12 px-2"
                        disabled={field.value !== EWebtoonComicsPaymentFormat.RS_MG}
                        value={field.value === EWebtoonComicsPaymentFormat.RS_MG ? mgStat : ""}
                        onChange={(e) =>
                          handleChangePaymentFormatStat(e, EWebtoonComicsPaymentFormat.MG)
                        }
                        onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
                      />
                      .
                      <Input
                        className="input-border rounded w-12 px-2"
                        disabled={field.value !== EWebtoonComicsPaymentFormat.RS_MG}
                        value={field.value === EWebtoonComicsPaymentFormat.RS_MG ? rsStat : ""}
                        onChange={(e) =>
                          handleChangePaymentFormatStat(e, EWebtoonComicsPaymentFormat.RS)
                        }
                        onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
                      />
                      %
                    </div>
                  </div>
                </div>
                {errors.paymentFormat && (
                  <p className="text-red-400">{errors.paymentFormat.message}</p>
                )}
              </>
            )}
          />
        }
      />
    ),
    watch("landingSite") === EEventPartnerSite.TOOTHREE &&
      [EWebtoonComicsPaymentFormat.MG, EWebtoonComicsPaymentFormat.RS_MG].includes(
        watch("paymentFormat") as EWebtoonComicsPaymentFormat,
      ) && (
        <FormGrid.Column
          key="Author Payment Type"
          title="Author Payment Type"
          item={
            <Controller
              name="paymentType"
              control={control}
              render={({ field }) => (
                <div className="flex items-center gap-10">
                  <div className="flex items-center gap-2">
                    <Input
                      id="FLKZ"
                      {...field}
                      type="radio"
                      value="1"
                      checked={field.value === "1"}
                      className="w-5 h-5 cursor-pointer"
                    />
                    <label htmlFor="FLKZ" className="cursor-pointer">
                      FLKZ
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      id="EP"
                      {...field}
                      type="radio"
                      value="0"
                      checked={field.value === "0"}
                      className="w-5 h-5 cursor-pointer"
                    />
                    <label htmlFor="EP" className="cursor-pointer">
                      EP
                    </label>
                  </div>
                </div>
              )}
            />
          }
        />
      ),
    <FormGrid.Column
      key="Image(PC)"
      title={
        <div className="flex flex-col">
          <span>Image(PC)</span>
          <span>(840 x 1200)</span>
        </div>
      }
      item={
        <Controller
          name="imagePc"
          control={control}
          rules={{
            validate: {
              required: () => {
                if (!imagePC.path || !imagePC.thumbnail) return "The field is required";
              },
            },
          }}
          render={({ field }) => (
            <>
              <div className="flex items-center gap-2">
                {imagePC.path && (
                  <div
                    className="w-[48px] h-[48px] bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${imagePC.path})` }}
                  ></div>
                )}
                <div className="w-[20px] h-[20px]">
                  <label htmlFor="Image PC">
                    <OpenFolderIcon
                      className={cn("fill-[#171717]", isUploadingImage1 && "cursor-default")}
                    />
                  </label>
                  <UploadInput
                    {...field}
                    onChange={(e) => handleChangeImage(e, "pc")}
                    disabled={isUploadingImage1}
                    className="hidden"
                    id="Image PC"
                  />
                </div>
                <label>Choose file</label>
                {isUploadingImage1 && (
                  <div className="flex justify-center items-center h-full">
                    <div className="w-[20px] h-[20px] animate-spin ">
                      <LoadingIcon />
                    </div>
                  </div>
                )}
                {imagePC.path && (
                  <Button
                    type="button"
                    className="btn btn-md btn-primary"
                    onClick={() => handleDeleteImage("pc")}
                  >
                    Delete
                  </Button>
                )}
              </div>
              {errors.imagePc && <p className="text-red-400">{errors.imagePc.message}</p>}
            </>
          )}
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
        <Controller
          name="imageMobile"
          control={control}
          rules={{
            validate: {
              required: () => {
                if (!imageMobile.path || !imageMobile.thumbnail) return "The field is required";
              },
            },
          }}
          render={({ field }) => (
            <>
              <div className="flex items-center gap-2">
                {imageMobile.path && (
                  <div
                    className="w-[48px] h-[48px] bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${imageMobile.path})` }}
                  ></div>
                )}
                <div className="w-[20px] h-[20px]">
                  <label htmlFor="Image Mobile">
                    <OpenFolderIcon
                      className={cn("fill-[#171717]", isUploadingImage2 && "cursor-default")}
                    />
                  </label>
                  <UploadInput
                    {...field}
                    onChange={(e) => handleChangeImage(e, "mobile")}
                    disabled={isUploadingImage2}
                    className="hidden"
                    id="Image Mobile"
                  />
                </div>
                <label>Choose file</label>
                {isUploadingImage2 && (
                  <div className="flex justify-center items-center h-full">
                    <div className="w-[20px] h-[20px] animate-spin ">
                      <LoadingIcon />
                    </div>
                  </div>
                )}
                {imageMobile.path && (
                  <Button
                    type="button"
                    className="btn btn-md btn-primary"
                    onClick={() => handleDeleteImage("mobile")}
                  >
                    Delete
                  </Button>
                )}
              </div>
              {errors.imageMobile && <p className="text-red-400">{errors.imageMobile.message}</p>}
            </>
          )}
        />
      }
    />,
  ].filter((r) => r);

  const onSubmit = useCallback(
    async (data: ComicForm) => {
      try {
        data.title = data.title.trim();
        data.description = data.description.trim();
        setValue("title", data.title);
        setValue("description", data.description);

        const params: ComicUploadRequest = removeEmptyElementFromObj({
          ...data,
          webtoonGenresId: Number(data.webtoonGenresId),
          webtoonAuthorsId: Number(data.webtoonAuthorsId),
          rs: [EWebtoonComicsPaymentFormat.MG, EWebtoonComicsPaymentFormat.NONE].includes(
            data.paymentFormat as EWebtoonComicsPaymentFormat,
          )
            ? null
            : Number(data.rs),
          mg: [EWebtoonComicsPaymentFormat.RS, EWebtoonComicsPaymentFormat.NONE].includes(
            data.paymentFormat as EWebtoonComicsPaymentFormat,
          )
            ? null
            : Number(data.mg),
          paymentType: [EWebtoonComicsPaymentFormat.NONE, EWebtoonComicsPaymentFormat.RS].includes(
            data.paymentFormat as EWebtoonComicsPaymentFormat,
          )
            ? null
            : data.paymentType,
          expectedReleaseDate: moment(data.expectedReleaseDate).utc().format(),
          classification,
          day,
          imagePc: imagePC.path,
          imagePcThumbnail: imagePC.thumbnail,
          imageMobile: imageMobile.path,
          imageMobileThumbnail: imageMobile.thumbnail,
        });

        if (comic) {
          const res = await comicApi.updateComic({
            id: comic.id,
            body: params,
          });
          if (res.status === 200) {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Edit Comic Successfully!",
                type: "success",
              }),
            );
            router.back();
          }
        } else {
          const res = await comicApi.createComic(params);
          if (res.status === 201) {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Upload Comic Successfully!",
                type: "success",
              }),
            );
            router.back();
          }
        }
      } catch (err) {
        const type = err instanceof AxiosError ? err.response?.data?.type : undefined;
        if (typeof type === "string") {
          switch (type) {
            case ComicManagementTypeError.EXISTED: {
              setError("title", {
                message: "The title already exists in the system",
              });
              return;
            }

            default:
              break;
          }
        }
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Upload Comic Failed",
            type: "danger",
          }),
        );
      }
    },
    [classification, day, imagePC, imageMobile, dispatch, router, comic],
  );

  const handleNavigateToComicManagement = useCallback(() => {
    router.back();
  }, [router]);

  useEffect(() => {
    dispatch(getGenres());
    dispatch(getAuthors(transformSearchFilter()));
  }, [dispatch, transformSearchFilter]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FormGrid rows={rows} />
      <div className="flex justify-center gap-8 mt-10">
        <Button
          type="button"
          className="btn btn-md btn-primary w-[200px]"
          onClick={handleNavigateToComicManagement}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="btn btn-md btn-green-primary w-[200px]"
          disabled={isUploadingImage1 || isUploadingImage2 || isSubmitting}
        >
          Confirm
        </Button>
      </div>
    </form>
  );
};

export default ComicUploadForm;
