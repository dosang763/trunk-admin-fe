import axios, { AxiosError } from "axios";
import cn from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import Resizer from "react-image-file-resizer";
import { uuid } from "uuidv4";
import { EpisodeManagementTypeError, REG_EXP } from "../constants/constant";
import comicApi from "../features/content/comic/comicApi";
import { comicAsyncActions } from "../features/content/comic/comicSlice";
import {
  EWebtoonEpisodePaymentType,
  EpisodeForm,
  EpisodeInfo,
  EpisodeRequest,
} from "../features/content/comic/comicType";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import { UploadInput } from "./bases/UploadInput";
import FormGrid from "./commons/FormGrid";
import LoadingIcon from "./icons/LoadingIcon";
import OpenFolderIcon from "./icons/OpenFolderIcon";
import { FileService } from "../API/FileService";

interface Props {
  isEdit: boolean;
  episode?: EpisodeInfo;
}

const IMAGE_PATH = process.env.NEXT_PUBLIC_IMAGE_SERVER;

interface EpisodeImage {
  path: string;
  thumbnailPath: string;
}

const EpisodeUploadForm: React.FC<Props> = ({ isEdit, episode }) => {
  const router = useRouter();
  const { comicId } = router.query;
  const dispatch = useAppDispatch();
  const { comic, nextEpisode } = useAppSelector((state) => state.comic);
  const defaultValues = useMemo(
    () => ({
      title: "",
      episodeNumber: "",
      episodeString: "",
      expectedReleaseDate: "",
      paymentType: EWebtoonEpisodePaymentType.FREE,
      amount: "",
      avatar: "",
      images: [],
      imagesThumbnail: [],
      isDarkMode: "0",
      isNonUserViewing: false,
    }),
    [],
  );
  const currentEpisodeRef = useRef<number | undefined>(nextEpisode);
  currentEpisodeRef.current = nextEpisode;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    getValues,
    watch,
    clearErrors,
    setValue,
    setError,
    reset,
  } = useForm<EpisodeForm>({
    defaultValues,
  });
  const [isEnableEpisodeString, setIsEnableEpisodeString] = useState(false);
  const [avatar, setAvatar] = useState("");
  const [episodeImages, setEpisodeImages] = useState<EpisodeImage[]>([]);
  const [selectedEpisodeThumbnailImages, setSelectedEpisodeThumbnailImage] = useState<string[]>([]);
  const [isUploadingImage, setUploadingImage] = useState<boolean>(false);
  const [isUploadingEpisodeImage, setUploadingEpisodeImage] = useState<boolean>(false);
  const [isEditExpiredRelease, setIsEditExpiredRelease] = useState<boolean>(false);

  const now = useMemo(() => moment(), []);

  const isExpiredRelease = useMemo(
    () => Boolean(episode && moment(episode.expectedReleaseDate).diff(now) < 0),
    [episode, now],
  );

  const handleChangeEnableEpisodeString = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setIsEnableEpisodeString(e.target.checked);
    },
    [setValue],
  );

  const handleClickPaymentType = (value: EWebtoonEpisodePaymentType) => {
    if (value !== EWebtoonEpisodePaymentType.FREE) setValue("isNonUserViewing", false);
  };

  const handleChangeAvatar = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files) return;
      const file = e.target.files[0];
      clearErrors("avatar");
      try {
        setUploadingImage(true);

        const res = await FileService.uploadImage({
          folder: "webtoon",
          file,
        });

        setAvatar(`${IMAGE_PATH}/${res.data.path}`);
      } catch (e) {
        return null;
      } finally {
        setUploadingImage(false);
      }
    },
    [clearErrors],
  );

  const mapImagesAndThumbnails = useCallback((images: string[], thumbnails: string[]) => {
    if (!images.length || !thumbnails.length || images.length !== thumbnails.length) {
      return [];
    }
    return images.map((item, index) => ({
      path: item,
      thumbnailPath: thumbnails[index],
    }));
  }, []);

  const resizeFile = (file: any) =>
    new Promise((resolve) => {
      Resizer.imageFileResizer(
        file,
        500,
        1000,
        "JPEG",
        100,
        0,
        (uri) => {
          resolve(uri);
        },
        "file",
      );
    });

  const handleChangeEpisodeImages = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files) return;

      try {
        setUploadingEpisodeImage(true);
        const files = e.target.files;

        const thumbnailFiles = await Promise.all(
          Array.from(e.target.files).map((file: any) => resizeFile(file)),
        );
        const keys = Array.from(files).map((e) => uuid() + "-" + e.name.replace(/\s+/g, ""));
        clearErrors("images");
        const res = await FileService.generateUploadSignature({
          keys,
          folder: "webtoon",
        });

        const urls = res.data.urls;
        const thumbnailUrls = res.data.thumbnailUrls;

        await Promise.all([
          ...urls.map((url, index) =>
            axios.put(url, files[index], {
              headers: {
                "Content-Type": "image/jpeg",
              },
            }),
          ),
          ...thumbnailUrls.map((url, index) =>
            axios.put(url, thumbnailFiles[index], {
              headers: {
                "Content-Type": "image/jpeg",
              },
            }),
          ),
        ]);

        const urlsSave = keys.map((key) => `${IMAGE_PATH}/webtoon/${key}`);
        const thumbnailUrlsSave = keys.map((key) => `${IMAGE_PATH}/webtoon/thumbnail/${key}`);

        setEpisodeImages((prev) => [
          ...prev,
          ...mapImagesAndThumbnails(urlsSave, thumbnailUrlsSave),
        ]);
      } catch (e) {
        return null;
      } finally {
        setUploadingEpisodeImage(false);

        /**
         * Clear input value, files after upload
         *
         * When delete episodeImages state, input still has value, files. Need clear to upload the previous files
         */
        e.target.value = "";
        e.target.files = null;
      }
    },
    [clearErrors, mapImagesAndThumbnails],
  );

  const handleDeleteAvatar = useCallback(() => {
    setAvatar("");
  }, []);

  const handleSelectEpisodeThumbnailImages = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      if (selectedEpisodeThumbnailImages.includes(value)) {
        setSelectedEpisodeThumbnailImage((prev) => prev.filter((item) => item !== value));
      } else {
        setSelectedEpisodeThumbnailImage((prev) => [...prev, value]);
      }
    },
    [selectedEpisodeThumbnailImages],
  );

  const handleSelectAllEpisodeImage = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.checked) {
        setSelectedEpisodeThumbnailImage(episodeImages.map((item) => item.thumbnailPath));
      } else {
        setSelectedEpisodeThumbnailImage([]);
      }
    },
    [episodeImages],
  );

  const handleDeleteEpisodeImages = useCallback(() => {
    setEpisodeImages((prev) => {
      return prev.filter((item) => !selectedEpisodeThumbnailImages.includes(item.thumbnailPath));
    });
    setSelectedEpisodeThumbnailImage([]);
  }, [selectedEpisodeThumbnailImages]);

  const handleOpenConfirmEditEpisode = useCallback(() => {
    if (episode) return;
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        content: (
          <>
            <div className="mb-4">The next episode is episode {nextEpisode}</div>
            <div>Would you like to edit it?</div>
          </>
        ),
        onCancelHandler: () => {
          setValue("episodeNumber", (currentEpisodeRef.current || "").toString());
        },
        onActionHandler: () => {
          const formEpisode = Number(getValues("episodeNumber")) || 0;
          currentEpisodeRef.current = formEpisode;
        },

        confirmText: "Confirm",
        cancelText: "Cancel",
        customClassnameContent: "font-bold text-[#171717]",
      }),
    );
  }, [dispatch, episode, getValues, nextEpisode, setValue]);

  const onSubmit = useCallback(
    async (data: EpisodeForm) => {
      try {
        data.title = data.title.trim();
        setValue("title", data.title.trim());

        if (!data.title) {
          setError("title", {
            message: "The field is required",
          });
          return;
        }

        const transformFilter = removeEmptyElementFromObj({
          ...data,
          expectedReleaseDate: moment(data.expectedReleaseDate).utc().format(),
          amount: Number(data.amount),
        });
        const params: EpisodeRequest = {
          ...transformFilter,
          avatar: avatar,
          images: episodeImages.map((item) => item.path),
          imagesThumbnail: episodeImages.map((item) => item.thumbnailPath),
          episodeNumber: isEnableEpisodeString ? null : Number(data.episodeNumber),
          episodeString: isEnableEpisodeString ? data.episodeString : "",
          isDarkMode: data.isDarkMode === "0" ? false : true,
          isNonUserViewing: data.isNonUserViewing,
        };

        if (episode) {
          const res = await comicApi.updateEpisode({
            id: episode.id,
            body: params,
          });
          if (res.status === 200) {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Edit Episode Successfully!",
                type: "success",
              }),
            );
            router.back();
          }
        } else {
          const res = await comicApi.createEpisode({
            webtoonComicsId: Number(comicId),
            body: params,
          });
          if (res.status === 201) {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Upload Episode Successfully!",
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
            case EpisodeManagementTypeError.TITLE_EXISTED: {
              setError("title", {
                message: "The title already exists in the comics",
              });
              return;
            }

            case EpisodeManagementTypeError.EPISODE_EXISTED: {
              setError("episodeNumber", {
                message: "The episode already exists in the comics",
              });
              return;
            }

            default:
              break;
          }
        }

        dispatch(
          toastMessageActions.addToastMessage({
            title: "Upload Episode Failed",
            type: "danger",
          }),
        );
      }
    },
    [avatar, episodeImages, isEnableEpisodeString, episode, dispatch, router, comicId, setError],
  );

  useEffect(() => {
    if (comicId) {
      dispatch(comicAsyncActions.getComicDetail(Number(comicId)));
    }
  }, [comicId, dispatch]);

  useEffect(() => {
    if (isEdit && episode) {
      setValue("episodeNumber", String(Number(episode.episodeNumber) || ""));
      setValue("episodeString", episode.episodeString);
      setIsEnableEpisodeString(!!episode.episodeString);
      setValue("title", episode.title);
      setValue(
        "expectedReleaseDate",
        moment(episode.expectedReleaseDate).format("YYYY-MM-DD HH:mm"),
      );
      setValue("paymentType", episode.paymentType);
      setValue("amount", String(Number(episode.amount) || ""));
      setValue("isDarkMode", episode.isDarkMode ? "1" : "0");
      setValue("isNonUserViewing", episode.isNonUserViewing);
      setAvatar(episode.avatar);
      setEpisodeImages(mapImagesAndThumbnails(episode.images, episode.imagesThumbnail));
    } else if (!isEdit && !episode) {
      dispatch(comicAsyncActions.getNextEpisode(Number(comicId)));
      setValue("episodeNumber", String(nextEpisode || ""));
    }
    return () => {
      reset(defaultValues);
      setValue("episodeNumber", "");
    };
  }, [
    comicId,
    defaultValues,
    dispatch,
    episode,
    isEdit,
    mapImagesAndThumbnails,
    nextEpisode,
    reset,
    setValue,
  ]);

  const rows = [
    <FormGrid.Column
      key="Episode"
      title="Episode"
      item={
        <>
          <div className="flex gap-10 items-center">
            <Controller
              name="episodeNumber"
              control={control}
              rules={{ required: !isEnableEpisodeString && "The field is required" }}
              render={({ field }) => (
                <Input
                  {...field}
                  className={cn(
                    "input-border input-sm w-[100px]",
                    errors.episodeNumber && "!border-red-400",
                  )}
                  disabled={isEnableEpisodeString || isExpiredRelease}
                  onBlur={handleOpenConfirmEditEpisode}
                  onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
                />
              )}
            />
            <div className="flex items-center gap-2">
              <Input
                type="checkbox"
                onChange={handleChangeEnableEpisodeString}
                className="w-5 h-5 cursor-pointer"
                checked={isEnableEpisodeString}
                disabled={isExpiredRelease}
              />
              <Controller
                name="episodeString"
                control={control}
                rules={{
                  required: isEnableEpisodeString && "The field is required",
                }}
                render={({ field }) => (
                  <Input
                    {...field}
                    className={cn(
                      "input-border input-sm w-full",
                      errors.episodeString && "!border-red-400",
                    )}
                    disabled={!isEnableEpisodeString || isExpiredRelease}
                  />
                )}
              />
            </div>
          </div>
          {errors.episodeNumber && <p className="text-red-400">{errors.episodeNumber.message}</p>}
          {errors.episodeString && <p className="text-red-400">{errors.episodeString.message}</p>}
        </>
      }
    />,
    <FormGrid.Column
      key="Episode Title"
      title="Episode Title"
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
    <FormGrid.Column
      key="Expected Release Date"
      title={isExpiredRelease ? "Release Date" : "Expected Release Date"}
      item={
        <Controller
          name="expectedReleaseDate"
          control={control}
          rules={{ required: "The field is required" }}
          render={({ field }) => (
            <div className="flex items-center gap-10">
              {comic?.day && (
                <div className="capitalize">
                  Every {comic?.day.toString().replaceAll(",", ", ")}
                </div>
              )}
              <div className="flex items-center gap-3">
                <div>
                  <Input
                    {...field}
                    type="datetime-local"
                    className={cn(
                      "input-border input-sm w-full",
                      errors.expectedReleaseDate && "!border-red-400",
                    )}
                    min={moment().format("YYYY-MM-DD HH:mm")}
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
                            moment(episode?.expectedReleaseDate).format("YYYY-MM-DD HH:mm"),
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
            </div>
          )}
        />
      }
    />,
    <FormGrid.Column
      key="User Payment Type"
      title="User Payment Type"
      item={
        <Controller
          name="paymentType"
          control={control}
          render={({ field }) => (
            <div className="flex items-center gap-10">
              <div className="flex items-center gap-2">
                <Input
                  id="Free"
                  {...field}
                  type="radio"
                  value={EWebtoonEpisodePaymentType.FREE}
                  checked={field.value === EWebtoonEpisodePaymentType.FREE}
                  onClick={() => handleClickPaymentType(EWebtoonEpisodePaymentType.FREE)}
                  className="w-5 h-5 cursor-pointer"
                />
                <label htmlFor="Free" className="cursor-pointer">
                  Free
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  id={"FLKZ"}
                  {...field}
                  type="radio"
                  value={EWebtoonEpisodePaymentType.GT}
                  checked={field.value === EWebtoonEpisodePaymentType.GT}
                  onClick={() => handleClickPaymentType(EWebtoonEpisodePaymentType.GT)}
                  className="w-5 h-5 cursor-pointer"
                />
                <label htmlFor="FLKZ" className="cursor-pointer">
                  FLKZ
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  id={"EP"}
                  {...field}
                  type="radio"
                  value={EWebtoonEpisodePaymentType.RT}
                  checked={field.value === EWebtoonEpisodePaymentType.RT}
                  onClick={() => handleClickPaymentType(EWebtoonEpisodePaymentType.RT)}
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
    />,
    <FormGrid.Column
      key="Amount"
      title="Amount"
      item={
        <Controller
          name="amount"
          control={control}
          rules={{
            required:
              watch("paymentType") !== EWebtoonEpisodePaymentType.FREE && "The field is required",
            validate: {
              greaterThan0: (value) => {
                if (watch("paymentType") === EWebtoonEpisodePaymentType.FREE) return;

                return value.length && !Number(value) ? "Amount must be greater than 0" : undefined;
              },
            },
          }}
          render={({ field: { onChange, ...field } }) => (
            <>
              <Input
                {...field}
                onChange={(e) => {
                  const value = e.target.value;
                  if (!REG_EXP.DECIMAL_NUMBER.test(value)) return;

                  onChange(value);
                }}
                className={cn("input-border input-sm w-1/2", errors.amount && "!border-red-400")}
                disabled={getValues("paymentType") === EWebtoonEpisodePaymentType.FREE}
              />
              {errors.amount && <p className="text-red-400">{errors.amount.message}</p>}
            </>
          )}
        />
      }
    />,
    <FormGrid.Column
      key="Image"
      title="Image (200 x 120)"
      item={
        <Controller
          name="avatar"
          control={control}
          rules={{
            validate: {
              required: () => {
                if (!avatar) return "The field is required";
              },
            },
          }}
          render={({ field }) => (
            <>
              <div className="flex items-center gap-2">
                {avatar && (
                  <div
                    className="w-[74px] h-[74px] bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${avatar})` }}
                  ></div>
                )}
                <div className="w-[20px] h-[20px]">
                  <label htmlFor="Avatar">
                    <OpenFolderIcon
                      className={cn("fill-[#171717]", isUploadingImage && "cursor-default")}
                    />
                  </label>
                  <UploadInput
                    {...field}
                    disabled={isUploadingImage}
                    onChange={handleChangeAvatar}
                    className="hidden"
                    id="Avatar"
                  />
                </div>
                <label>Choose file</label>
                {isUploadingImage && (
                  <div className="flex justify-center items-center h-full">
                    <div className="w-[20px] h-[20px] animate-spin ">
                      <LoadingIcon />
                    </div>
                  </div>
                )}
                {avatar && (
                  <Button
                    type="button"
                    className="btn btn-md btn-primary"
                    onClick={handleDeleteAvatar}
                  >
                    Delete
                  </Button>
                )}
              </div>
              {errors.avatar && <p className="text-red-400">{errors.avatar.message}</p>}
            </>
          )}
        />
      }
    />,
    <FormGrid.Column
      key="Episode Image"
      title={
        <div className="flex flex-col items-center gap-2">
          <div>Episode Image (720 x 1018)</div>
          {episodeImages.length > 0 && (
            <div className="flex gap-2 items-center">
              <Input
                id="imageAll"
                type="checkbox"
                onChange={handleSelectAllEpisodeImage}
                className="w-5 h-5 cursor-pointer"
              />
              <label htmlFor="imageAll">Image All</label>
            </div>
          )}
        </div>
      }
      item={
        <Controller
          name="images"
          control={control}
          rules={{
            validate: {
              required: () => {
                if (episodeImages.length <= 0) return "The field is required";
              },
            },
          }}
          render={({ field }) => (
            <>
              <div className="flex items-center gap-2">
                {episodeImages.length > 0 && (
                  <div className="grid grid-cols-10 gap-4">
                    {episodeImages.map((image, index) => (
                      <div key={index}>
                        <div
                          className="w-[74px] h-[74px] bg-cover bg-center bg-no-repeat relative border-[1px] border-[#d3d0d0]"
                          style={{
                            backgroundImage: `url(${image.thumbnailPath})`,
                          }}
                        >
                          <Input
                            type="checkbox"
                            value={image.thumbnailPath}
                            checked={selectedEpisodeThumbnailImages.includes(image.thumbnailPath)}
                            onChange={handleSelectEpisodeThumbnailImages}
                            className="w-5 h-5 cursor-pointer absolute top-[-10px] left-[-10px] z-10"
                          />
                        </div>
                        <div className="text-center">{index + 1}</div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="w-[20px] h-[20px] flex-shrink-0">
                  <label htmlFor="Episode Images">
                    <OpenFolderIcon
                      className={cn("fill-[#171717]", isUploadingEpisodeImage && "cursor-default")}
                    />
                  </label>
                  <UploadInput
                    multiple
                    disabled={isUploadingEpisodeImage}
                    onChange={handleChangeEpisodeImages}
                    className="hidden cursor-default"
                    id="Episode Images"
                  />
                </div>
                <label className="flex-shrink-0">Choose file</label>
                {isUploadingEpisodeImage && (
                  <div className="flex justify-center items-center h-full">
                    <div className="w-[20px] h-[20px] animate-spin ">
                      <LoadingIcon />
                    </div>
                  </div>
                )}
                {episodeImages.length > 0 && (
                  <Button
                    type="button"
                    className="btn btn-md btn-primary"
                    onClick={handleDeleteEpisodeImages}
                    disabled={selectedEpisodeThumbnailImages.length <= 0}
                  >
                    Delete
                  </Button>
                )}
              </div>
              {errors.images && <p className="text-red-400">{errors.images.message}</p>}
            </>
          )}
        />
      }
    />,
    <FormGrid.Column
      key="Non-User Viewing Setting"
      title="Non-User Viewing Setting"
      item={
        <Controller
          name="isNonUserViewing"
          control={control}
          render={({ field }) => (
            <div className="flex items-center gap-10">
              <Input
                type="checkbox"
                onChange={(e) => setValue("isNonUserViewing", e.target.checked)}
                className="w-5 h-5 cursor-pointer"
                checked={field.value}
                disabled={getValues("paymentType") !== EWebtoonEpisodePaymentType.FREE}
              />
            </div>
          )}
        />
      }
    />,
    <FormGrid.Column
      key="BG Color Select"
      title="BG Color Select"
      item={
        <Controller
          name="isDarkMode"
          control={control}
          render={({ field }) => (
            <div className="flex items-center gap-10">
              <div className="flex items-center gap-2">
                <Input
                  id="lightMode"
                  {...field}
                  type="radio"
                  value="0"
                  checked={field.value === "0"}
                  className="w-5 h-5 cursor-pointer"
                />
                <label htmlFor="White(#FFFFFF)" className="cursor-pointer">
                  White(#FFFFFF)
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  id="darkMode"
                  {...field}
                  type="radio"
                  value="1"
                  checked={field.value === "1"}
                  className="w-5 h-5 cursor-pointer"
                />
                <label htmlFor="Black(#000000)" className="cursor-pointer">
                  Black(#000000)
                </label>
              </div>
            </div>
          )}
        />
      }
    />,
  ];

  const handleNavigateToEpisodeList = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FormGrid rows={rows} />
      <div className="flex justify-center gap-8 mt-10">
        <Button
          type="button"
          className="btn btn-md btn-primary w-[200px]"
          onClick={handleNavigateToEpisodeList}
        >
          Cancel
        </Button>
        <Button
          disabled={isUploadingImage || isUploadingEpisodeImage || isSubmitting}
          type="submit"
          className="btn btn-md btn-green-primary w-[200px]"
        >
          Confirm
        </Button>
      </div>
    </form>
  );
};

export default EpisodeUploadForm;
