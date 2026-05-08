import moment from "moment";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { comicAsyncActions } from "../../../../features/content/comic/comicSlice";
import { EpisodeForm, EpisodeInfo } from "../../../../features/content/comic/comicType";
import { useAppDispatch, useAppSelector } from "../../../../hooks/common";
import { Button } from "../../../bases/Button";
import { Input } from "../../../bases/Input";
import FormGrid from "../../../commons/FormGrid";
import BGColorSelectField from "../field-controller/BGColorSelectField";
import EpisodeNumberField from "../field-controller/EpisodeNumberField";
import ExpectedReleaseDateField from "../field-controller/ExpectedReleaseDateField";
import ImageField from "../field-controller/ImageField";
import ImageUploadMultiField from "../field-controller/ImageUploadMultiField";
import NoneUserViewCheckbox from "../field-controller/NoneUserViewCheckbox";
import TitleField from "../field-controller/TitleField";
import UserPaymentType from "../field-controller/UserPaymentType";
// import PaymentAmount from "../field-controller/PaymentAmount";
import { PAYMENT_TYPE } from "@/app/utils/enum";
import { convertImageUrl } from "@/app/utils/image";

interface Props {
  isEdit?: boolean;
  episode?: EpisodeInfo;
  onSubmit: (data: EpisodeForm) => Promise<void>;
}

const defaultValues: EpisodeForm = {
  title: "",
  episodeNumber: null,
  episodeString: "",
  expectedReleaseDate: "",
  bgColor: "#ffffff",
  thumbnail: "",
  thumbnailNonAdult: "",
  thumbnailSeventeen: "",
  noneUserViewing: null,
  images: [],
  enableEpisodeString: false,
  paymentType: PAYMENT_TYPE.FREE,
  paymentUnit: "krw",
  paymentAmount: null,
};

const EpisodeUploadForm: React.FC<Props> = ({ isEdit, episode, onSubmit }) => {
  const router = useRouter();
  const { comicId, title } = router.query;
  const dispatch = useAppDispatch();
  const { episodes, episodeFilter, comic } = useAppSelector((state) => state.comic);

  // Calculate next episode number from existing episodes
  const calculatedNextEpisode = useMemo(() => {
    if (episodes.length === 0) return 1;

    // Find the highest episode number from existing episodes
    const maxEpisodeNumber = episodes.reduce((max, ep) => {
      const episodeNum = ep.episodeNumber || 0;
      return Math.max(max, episodeNum);
    }, 0);

    return maxEpisodeNumber + 1;
  }, [episodes]);

  // Use calculated value instead of API value
  const currentNextEpisode = calculatedNextEpisode;
  const currentEpisodeRef = useRef<number | undefined>(currentNextEpisode);
  currentEpisodeRef.current = currentNextEpisode;

  const methods = useForm<EpisodeForm>({
    defaultValues,
  });
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
    reset,
  } = methods;

  const [episodeImages, setEpisodeImages] = useState<string[]>([]);
  const [isUploadingImage, setUploadingImage] = useState<boolean>(false);
  const [isUploadingEpisodeImage, setUploadingEpisodeImage] = useState<boolean>(false);
  const [deleteList, setDeleteList] = useState<string[]>([]);

  const now = useMemo(() => moment(), []);

  const isExpiredRelease = useMemo(
    () => Boolean(episode && moment(episode.expectedReleaseDate).diff(now) < 0),
    [episode, now],
  );

  const handleSelectAllEpisodeImage = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setDeleteList(e.target.checked ? episodeImages : []);
    },
    [episodeImages],
  );

  useEffect(() => {
    if (comicId) {
      dispatch(comicAsyncActions.getComicDetail(Number(comicId)));
      dispatch(
        comicAsyncActions.getEpisodes({
          id: Number(comicId),
          ...episodeFilter,
        }),
      )
        .unwrap()
        .finally(() => {});
    }
    dispatch(comicAsyncActions.getNextEpisode(Number(comicId)));
  }, [comicId, dispatch]);

  const initImages = useMemo(() => {
    if (episode && episode.images.length) return episode.images.map((image) => image.path);
    return [];
  }, [episode]);

  useEffect(() => {
    if (episode) {
      setEpisodeImages(episode.images.length ? episode.images.map((image) => image.path) : []);
      reset({
        title: episode.title,
        episodeNumber: episode.episodeNumber,
        episodeString: episode.episodeString,
        expectedReleaseDate: moment(episode.expectedReleaseDate).format("YYYY-MM-DD HH:mm"),
        paymentType: episode.paymentType as PAYMENT_TYPE,
        paymentAmount: episode.paymentAmount,
        paymentUnit: episode.paymentUnit,
        bgColor: episode.bgColor,
        noneUserViewing: episode.noneUserViewing,
        images: episode.images.map((image) => image.path),
        thumbnail: episode.thumbnail,
        thumbnailNonAdult: episode.thumbnailNonAdult,
        thumbnailSeventeen: episode.thumbnailSeventeen,
        enableEpisodeString: false,
      });
    } else if (currentNextEpisode && !isEdit) {
      reset({
        ...defaultValues,
        episodeNumber: currentNextEpisode,
        title: title?.toString(),
      });
    }
  }, [currentNextEpisode, episode, title, comic?.isAdult, isEdit, reset]);

  const rows = [
    <FormGrid.Column
      key="Title"
      title="Title"
      itemClassName="!py-0"
      item={
        <div className="w-full h-full flex ">
          <div className="w-[50%] h-full border-r border-[#171717]/30 pr-2 flex items-center font-bold">
            {comic?.title}
          </div>
          <div className="w-[50%] h-full flex items-center ml-[30px] font-bold">
            {comic?.isAdult ? "Adult" : "Non-adult"}
          </div>
        </div>
      }
    />,
    <FormGrid.Column
      key="Episode"
      title="Episode"
      item={<EpisodeNumberField name="episodeNumber" control={control} />}
    />,
    <FormGrid.Column
      key="Episode Title"
      title="Episode Title"
      item={<TitleField name="title" control={control} />}
    />,
    <FormGrid.Column
      key="Expected Release Date"
      title={isExpiredRelease && isEdit ? "Release Date" : "Expected Release Date"}
      item={
        <ExpectedReleaseDateField
          name="expectedReleaseDate"
          control={control}
          withDay={false}
          expectedReleaseDate={useWatch({ control, name: "expectedReleaseDate" })}
          disableEditWhenExpired={isEdit && isExpiredRelease}
        />
      }
    />,
    <FormGrid.Column
      key="User Payment Type"
      title="User Payment Type"
      item={<UserPaymentType name="paymentType" control={control} />}
    />,
    // <FormGrid.Column
    //   key="Amount"
    //   title="Amount"
    //   item={<PaymentAmount name="paymentAmount" control={control} />}
    // />,
    <FormGrid.Column
      key="Image"
      titleLeft="Non Adult"
      title="Image (200 x 120)"
      item={
        <div className="flex flex-col justify-center">
          <ImageField
            key="Image(PC)"
            name="thumbnailNonAdult"
            control={control}
            initImage={convertImageUrl(episode?.thumbnailNonAdult || episode?.thumbnail || "")}
            onProgressUploading={(state) => setUploadingImage(state)}
          />
        </div>
      }
    />,
    comic?.isAdult ? (
      <>
        <FormGrid.Column
          key="Image"
          titleLeft={"Adult (17.5)"}
          title="Image (200 x 120)"
          item={
            <div className="flex flex-col justify-center">
              <ImageField
                required={false}
                key="Image(PC)"
                name="thumbnailSeventeen"
                control={control}
                initImage={convertImageUrl(episode?.thumbnailSeventeen || "")}
                onProgressUploading={(state) => setUploadingImage(state)}
                validateWith="thumbnail"
              />
            </div>
          }
        />
      </>
    ) : null,
    comic?.isAdult ? (
      <>
        <FormGrid.Column
          key="Image"
          titleLeft={"Adult (19+)"}
          title="Image (200 x 120)"
          item={
            <div className="flex flex-col justify-center">
              <ImageField
                required={false}
                key="Image(PC)"
                name="thumbnail"
                control={control}
                initImage={convertImageUrl(episode?.thumbnail || "")}
                onProgressUploading={(state) => setUploadingImage(state)}
                validateWith="thumbnailSeventeen"
              />
            </div>
          }
        />
      </>
    ) : null,
    <FormGrid.Column
      key="Episode Image"
      title={
        <div className="flex flex-col items-center gap-2">
          <div>Episode Image (720 x 1018)</div>
          {episodeImages.length > 0 && (
            <div className="flex gap-2 items-center justify-center">
              <Input
                id="imageAll"
                type="checkbox"
                checked={deleteList.sort().join(",") === episodeImages.sort().join(",")}
                onChange={handleSelectAllEpisodeImage}
                className="w-5 h-5 cursor-pointer"
              />
              <label htmlFor="imageAll" className="select-none cursor-pointer">
                Image All
              </label>
            </div>
          )}
        </div>
      }
      item={
        <ImageUploadMultiField
          name="images"
          control={control}
          initImages={initImages}
          onUploadComplete={(images) => setEpisodeImages(images)}
          onProgressUploading={(state) => setUploadingEpisodeImage(state)}
          deleteList={deleteList}
          setDeleteList={setDeleteList}
        />
      }
    />,
    <FormGrid.Column
      key="Non-User Viewing Setting"
      title="Non-User Viewing Setting"
      item={<NoneUserViewCheckbox name="noneUserViewing" control={control} />}
    />,
    <FormGrid.Column
      key="BG Color Select"
      title="BG Color Select"
      item={<BGColorSelectField name="bgColor" control={control} />}
    />,
  ];

  const handleNavigateToEpisodeList = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <FormProvider {...methods}>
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
    </FormProvider>
  );
};

export default EpisodeUploadForm;
