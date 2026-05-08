import { Input } from "@/app/components/bases/Input";
import { EpisodeForm } from "@/app/features/content/comic/comicType";
import { modalSliceActions } from "@/app/features/modal/modal";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import classNames from "classnames";
import { useCallback, useRef } from "react";
import { Control, Controller, Path, useFormContext, useWatch } from "react-hook-form";

interface EpisodeNumberFieldProps {
  name: Path<EpisodeForm>;
  control: Control<EpisodeForm>;
  disabled?: boolean;
}

const EpisodeNumberField = ({ control }: EpisodeNumberFieldProps) => {
  const {
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<EpisodeForm>();
  const dispatch = useAppDispatch();
  const { nextEpisode } = useAppSelector((state) => state.comic);
  const currentEpisodeRef = useRef<number | undefined>(nextEpisode);
  currentEpisodeRef.current = nextEpisode;

  const enableEpisodeString = useWatch({ control, name: "enableEpisodeString" });

  const handleChangeEnableEpisodeString = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setValue("enableEpisodeString", e.target.checked);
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
          // const formEpisode = Number(getValues("episodeNumber")) || 0;
          // currentEpisodeRef.current = formEpisode;
        },
        onActionHandler: () => {
          // setValue("episodeNumber", currentEpisodeRef.current || 0);
        },

        confirmText: "Confirm",
        cancelText: "Cancel",
        customClassnameContent: "font-bold text-[#171717]",
      })
    );
  }, [dispatch, getValues, nextEpisode, setValue]);

  return (
    <>
      <div className="flex gap-10 items-start">
        <div className="flex flex-col gap-2">
          <Controller
            name="episodeNumber"
            control={control}
            rules={{ required: !enableEpisodeString && "The field is required" }}
            render={({ field: { value, ...rest } }) => (
              <Input
                {...rest}
                value={value ?? ""}
                className={classNames(
                  "input-border input-sm w-[100px]",
                  errors.episodeNumber && "!border-red-400"
                )}
                // disabled={enableEpisodeString || isExpiredRelease || disabled}
                onBlur={handleOpenConfirmEditEpisode}
                onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
              />
            )}
          />
          {errors.episodeNumber && (
            <p className="text-red-400">{errors.episodeNumber.message?.toString()}</p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Input
              type="checkbox"
              onChange={handleChangeEnableEpisodeString}
              className="w-5 h-5 cursor-pointer"
              checked={enableEpisodeString}
              // disabled={isExpiredRelease || disabled}
            />
            <Controller
              name="episodeString"
              control={control}
              rules={{
                required: enableEpisodeString && "The field is required",
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  className={classNames(
                    "input-border input-sm w-full",
                    errors.episodeString && enableEpisodeString && "!border-red-400"
                  )}
                  disabled={!enableEpisodeString}
                />
              )}
            />
          </div>
          {errors.episodeString && enableEpisodeString && (
            <p className="text-red-400">{errors.episodeString.message?.toString()}</p>
          )}
        </div>
      </div>
    </>
  );
};

export default EpisodeNumberField;
