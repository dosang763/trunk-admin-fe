import { Control, Controller } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";
import { useState } from "react";
import { Input } from "@/app/components/bases/Input";
import classNames from "classnames";
import moment from "moment";
import { Button } from "@/app/components/bases/Button";

interface ExpectedReleaseDateFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}

const ExpectedReleaseDateField = ({ control }: ExpectedReleaseDateFieldProps) => {
  const [isEditExpiredRelease, setIsEditExpiredRelease] = useState<boolean>(false);
  const isExpiredRelease = false;
  // useMemo(
  //   () => Boolean(comic && moment(comic.expectedReleaseDate).diff(now) < 0),
  //   [comic]
  // );

  return (
    <Controller
      name="expectedReleaseDate"
      control={control}
      rules={{
        required: "The field is required",
      }}
      render={({ field, fieldState: { error } }) => (
        <div className="flex items-center gap-3">
          <div>
            <Input
              {...field}
              type="datetime-local"
              min={moment().format("YYYY-MM-DD HH:mm")}
              className={classNames("input-border input-sm w-full", error && "!border-red-400")}
              disabled={isExpiredRelease && !isEditExpiredRelease}
            />
            {error && <p className="text-red-400">{error.message}</p>}
          </div>
          <div>
            {isExpiredRelease && (
              <Button
                type="button"
                className="btn btn-md btn-third"
                onClick={() => {
                  if (isExpiredRelease && isEditExpiredRelease) {
                    // setValue(
                    //   "expectedReleaseDate",
                    //   moment(comic?.expectedReleaseDate).format("YYYY-MM-DD HH:mm")
                    // );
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
  );
};

export default ExpectedReleaseDateField;
