import { Control, Controller, Path, useFormContext, useWatch } from "react-hook-form";
import { Input } from "@/app/components/bases/Input";
import { useCallback, useMemo, useRef } from "react";
import { EpisodeForm } from "@/app/features/content/comic/comicType";
import classNames from "classnames";
import moment from "moment";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { modalSliceActions } from "@/app/features/modal/modal";

interface EpisodeNumberFieldProps {
  name: Path<EpisodeForm>;
  control: Control<EpisodeForm>;
  disabled?: boolean;
}

const EpisodeNumberField = ({ name, control, disabled }: EpisodeNumberFieldProps) => {
  const {
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<EpisodeForm>();
  const dispatch = useAppDispatch();
  const { nextEpisode } = useAppSelector((state) => state.comic);
  const currentEpisodeRef = useRef<number | undefined>(nextEpisode);
  currentEpisodeRef.current = nextEpisode;

  const now = useMemo(() => moment(), []);
  const expectedReleaseDate = useWatch({ control, name: "expectedReleaseDate" });
  const isExpiredRelease = useMemo(
    () => Boolean(expectedReleaseDate && moment(expectedReleaseDate).diff(now) < 0),
    [expectedReleaseDate, now]
  );
  const isEnableEpisodeString = useWatch({ control, name: "isEnableEpisodeString" });

  const handleChangeEnableEpisodeString = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setValue("isEnableEpisodeString", e.target.checked);
    },
    [setValue]
  );

  const handleOpenConfirmEditEpisode = useCallback(() => {
    // if (episode) return;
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
          setValue("episodeNumber", currentEpisodeRef.current || 0);
        },
        onActionHandler: () => {
          const formEpisode = Number(getValues("episodeNumber")) || 0;
          currentEpisodeRef.current = formEpisode;
        },

        confirmText: "Confirm",
        cancelText: "Cancel",
        customClassnameContent: "font-bold text-[#171717]",
      })
    );
  }, [dispatch, getValues, nextEpisode, setValue]);

  return (
    <>
      <div className="flex gap-10 items-center">
        <Controller
          name="episodeNumber"
          control={control}
          rules={{ required: !isEnableEpisodeString && "The field is required" }}
          render={({ field: { value, ...rest } }) => (
            <Input
              {...rest}
              value={value || ""}
              className={classNames(
                "input-border input-sm w-[100px]",
                errors.episodeNumber && "!border-red-400"
              )}
              // disabled={isEnableEpisodeString || isExpiredRelease || disabled}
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
            disabled={isExpiredRelease || disabled}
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
                className={classNames(
                  "input-border input-sm w-full",
                  errors.episodeString && "!border-red-400"
                )}
                disabled={!isEnableEpisodeString || isExpiredRelease || disabled}
              />
            )}
          />
        </div>
      </div>
      {errors.episodeNumber && (
        <p className="text-red-400">{errors.episodeNumber.message?.toString()}</p>
      )}
      {errors.episodeString && (
        <p className="text-red-400">{errors.episodeString.message?.toString()}</p>
      )}
    </>
  );
};

export default EpisodeNumberField;
