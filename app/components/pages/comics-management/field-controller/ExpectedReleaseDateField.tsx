import { Control, Controller, FieldValues, Path, useFormContext } from "react-hook-form";
import { useMemo, useState } from "react";
import { Input } from "@/app/components/bases/Input";
import classNames from "classnames";
import moment from "moment";
import { Button } from "@/app/components/bases/Button";
import { useAppSelector } from "@/app/hooks/common";

interface ExpectedReleaseDateFieldProps<TFieldValues extends FieldValues = FieldValues> {
  name: Path<TFieldValues>;
  control: Control<TFieldValues>;
  withDay?: boolean;
  expectedReleaseDate?: string;
  disableEditWhenExpired?: boolean;
}

const ExpectedReleaseDateField = <TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  withDay,
  expectedReleaseDate,
  disableEditWhenExpired,
}: ExpectedReleaseDateFieldProps<TFieldValues>) => {
  const { setValue } = useFormContext<TFieldValues>();
  const { comic } = useAppSelector((state) => state.comic);
  const [isEditExpiredRelease, setIsEditExpiredRelease] = useState<boolean>(false);

  const now = useMemo(() => moment(), []);
  const isExpiredRelease = useMemo(
    () => Boolean(expectedReleaseDate && moment(expectedReleaseDate).diff(now) < 0),
    [expectedReleaseDate]
  );
  return (
    <Controller
      name={name}
      control={control}
      rules={{
        required: "The field is required",
      }}
      render={({ field, fieldState: { error } }) => (
        <div className="flex items-center gap-10">
          {withDay && comic?.settingDate.length && (
            <div className="capitalize">
              Every {comic?.settingDate.map((item) => item.setting.value).join(", ")}
            </div>
          )}
          <div className="flex gap-3 items-start">
            <div>
              <Input
                {...field}
                type="datetime-local"
                min={moment().format("YYYY-MM-DDTHH:mm")}
                className={classNames("input-border input-sm w-full", error && "!border-red-400")}
                disabled={isExpiredRelease && (disableEditWhenExpired || !isEditExpiredRelease)}
                onClick={() => {
                  setValue(name, moment().format("YYYY-MM-DD HH:mm") as any);
                }}
              />
              {error && <p className="text-red-400">{error.message}</p>}
            </div>
            <div>
              {isExpiredRelease && !disableEditWhenExpired && (
                <Button
                  type="button"
                  className="btn btn-md btn-third"
                  onClick={() => {
                    if (isExpiredRelease && isEditExpiredRelease) {
                      setValue(
                        name,
                        moment(comic?.expectedReleaseDate).format("YYYY-MM-DD HH:mm") as any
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
  );
};

export default ExpectedReleaseDateField;
