import moment from "moment";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { comicAsyncActions } from "../../../../features/content/comic/comicSlice";
import { EpisodeForm, EpisodeInfo } from "../../../../features/content/comic/comicType";
import { useAppDispatch, useAppSelector } from "../../../../hooks/common";
import { Button } from "../../../bases/Button";
import { Input } from "../../../bases/Input";
import FormGrid from "../../../commons/FormGrid";
import NoneUserViewCheckbox from "../field-controller/NoneUserViewCheckbox";
import BGColorSelectField from "../field-controller/BGColorSelectField";
import ImageField from "../field-controller/ImageField";
import ImageUploadMultiField from "../field-controller/ImageUploadMultiField";
import TitleField from "../field-controller/TitleField";
import EpisodeNumberField from "../field-controller/EpisodeNumberField";
import ExpectedReleaseDateField from "../field-controller/ExpectedReleaseDateField";
import UserPaymentType from "../field-controller/UserPaymentType";
import PaymentAmount from "../field-controller/PaymentAmount";
import { PAYMENT_TYPE } from "@/app/utils/enum";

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
  noneUserViewing: false,
  images: [],
  isEnableEpisodeString: false,
  paymentType: PAYMENT_TYPE.FREE,
  paymentUnit: "krw",
  paymentAmount: null,
};

const EpisodeUploadForm: React.FC<Props> = ({ isEdit, episode, onSubmit }) => {
  const router = useRouter();
  const { comicId } = router.query;
  const dispatch = useAppDispatch();
  const { nextEpisode } = useAppSelector((state) => state.comic);

  const currentEpisodeRef = useRef<number | undefined>(nextEpisode);
  currentEpisodeRef.current = nextEpisode;

  const methods = useForm<EpisodeForm>({
    defaultValues,
  });
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
    watch,
    setValue,
    reset,
  } = methods;

  const [episodeImages, setEpisodeImages] = useState<{ path: string; order: number }[]>([]);
  const [isUploadingImage, setUploadingImage] = useState<boolean>(false);
  const [isUploadingEpisodeImage, setUploadingEpisodeImage] = useState<boolean>(false);

  const now = useMemo(() => moment(), []);

  const isExpiredRelease = useMemo(
    () => Boolean(episode && moment(episode.expectedReleaseDate).diff(now) < 0),
    [episode, now]
  );

  const handleSelectAllEpisodeImage = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setValue("images", e.target.checked ? episodeImages : []);
    },
    [episodeImages]
  );

  useEffect(() => {
    if (comicId) {
      dispatch(comicAsyncActions.getComicDetail(Number(comicId)));
    }
    dispatch(comicAsyncActions.getNextEpisode(Number(comicId)));
  }, [comicId, dispatch]);

  const initImages = useMemo(() => {
    if (episode && episode.images.length)
      return episode.images.map((image, index) => ({ path: image.path, order: index }));
    return [];
  }, [episode]);

  useEffect(() => {
    if (episode) {
      setEpisodeImages(
        episode.images.length
          ? episode.images.map((image) => ({ path: image.path, order: image.order }))
          : []
      );
      reset({
        title: episode.title,
        episodeNumber: episode.episodeString ? null : episode.episodeNumber,
        episodeString: episode.episodeString,
        expectedReleaseDate: moment(episode.expectedReleaseDate).format("YYYY-MM-DD HH:mm"),
        paymentType: episode.paymentType as PAYMENT_TYPE,
        paymentAmount: episode.paymentAmount,
        paymentUnit: episode.paymentUnit,
        bgColor: episode.bgColor,
        noneUserViewing: episode.nonUserViewing,
        images: episode.images.map((image) => ({ path: image.path, order: image.order })),
        thumbnail: episode.thumbnail,
        isEnableEpisodeString: !!episode.episodeString,
      });
    } else if (nextEpisode) reset({ ...defaultValues, episodeNumber: nextEpisode });
  }, [nextEpisode, episode]);

  const rows = [
    <FormGrid.Column
      key="Episode"
      title="Episode"
      item={<EpisodeNumberField name="episodeNumber" control={control} disabled={isEdit} />}
    />,
    <FormGrid.Column
      key="Episode Title"
      title="Episode Title"
      item={<TitleField name="title" control={control} />}
    />,
    <FormGrid.Column
      key="Expected Release Date"
      title={isExpiredRelease ? "Release Date" : "Expected Release Date"}
      item={<ExpectedReleaseDateField name="expectedReleaseDate" control={control} withDay />}
    />,
    <FormGrid.Column
      key="User Payment Type"
      title="User Payment Type"
      item={<UserPaymentType name="paymentType" control={control} />}
    />,
    <FormGrid.Column
      key="Amount"
      title="Amount"
      item={<PaymentAmount name="paymentAmount" control={control} />}
    />,
    <FormGrid.Column
      key="Image"
      title="Image (200 x 120)"
      item={
        <ImageField
          key="Image(PC)"
          name="thumbnail"
          control={control}
          initImage={episode?.thumbnail}
          onProgressUploading={(state) => setUploadingImage(state)}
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
                checked={watch("images")?.length === episodeImages.length}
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
          onUploadComplete={(images) =>
            setEpisodeImages((prev) => [...prev, { path: images, order: prev.length + 1 }])
          }
          onReset={(newImages) => setEpisodeImages(newImages)}
          onProgressUploading={(state) => setUploadingEpisodeImage(state)}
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
