import { Control, Controller, UseFormGetValues } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";
import { EWebtoonComicsPaymentFormat } from "@/app/features/content/comic/comicType";
import { Input } from "@/app/components/bases/Input";
import { useCallback } from "react";

interface PaymentFormatFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
  getValues: UseFormGetValues<ComicForm>;
}

const PaymentFormatField = ({ control, getValues }: PaymentFormatFieldProps) => {
  const handleChangePaymentFormat = useCallback(() => {
    // clearErrors("paymentFormat");
    // setValue(EWebtoonComicsPaymentFormat.RS, "");
    // setValue(EWebtoonComicsPaymentFormat.MG, "");
  }, []);

  const handleChangePaymentFormatStat = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement>,
      key: EWebtoonComicsPaymentFormat.RS | EWebtoonComicsPaymentFormat.MG
    ) => {
      // setValue(key, e.target.value);
      // clearErrors("paymentFormat");
    },
    []
  );

  return (
    <Controller
      name="authorPaymentFormatId"
      control={control}
      rules={{
        validate: {
          required: (value) => {
            return "required";
            // const rs = getValues(EWebtoonComicsPaymentFormat.RS);
            // const mg = getValues(EWebtoonComicsPaymentFormat.MG);

            // switch (value) {
            //   case EWebtoonComicsPaymentFormat.RS: {
            //     if (!rs.length) return "The field is required";
            //     if (!Number(rs)) return "Amount must be greater than 0";

            //     return;
            //   }

            //   case EWebtoonComicsPaymentFormat.MG: {
            //     if (!mg.length) return "The field is required";
            //     if (!Number(mg)) return "Amount must be greater than 0";

            //     return;
            //   }

            //   case EWebtoonComicsPaymentFormat.RS_MG: {
            //     if (!rs.length || !mg.length) return "The field is required";
            //     if (!Number(rs) || !Number(mg)) return "Amount must be greater than 0";

            //     return;
            //   }

            //   default:
            //     break;
            // }
          },
        },
      }}
      render={({ field: { onChange, ...field }, fieldState: { error } }) => (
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
                checked={
                  (field.value as unknown as EWebtoonComicsPaymentFormat) ===
                  EWebtoonComicsPaymentFormat.NONE
                }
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
                checked={
                  (field.value as unknown as EWebtoonComicsPaymentFormat) ===
                  EWebtoonComicsPaymentFormat.RS
                }
                className="w-5 h-5 cursor-pointer"
              />
              <label htmlFor={EWebtoonComicsPaymentFormat.RS} className="cursor-pointer">
                RS
              </label>
              <Input
                className="input-border rounded w-12 px-2"
                disabled={
                  (field.value as unknown as EWebtoonComicsPaymentFormat) !==
                  EWebtoonComicsPaymentFormat.RS
                }
                value={
                  (field.value as unknown as EWebtoonComicsPaymentFormat) ===
                  EWebtoonComicsPaymentFormat.RS
                    ? ""
                    : ""
                }
                onChange={(e) => handleChangePaymentFormatStat(e, EWebtoonComicsPaymentFormat.RS)}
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
                checked={
                  (field.value as unknown as EWebtoonComicsPaymentFormat) ===
                  EWebtoonComicsPaymentFormat.MG
                }
                className="w-5 h-5 cursor-pointer"
              />
              <label htmlFor={EWebtoonComicsPaymentFormat.MG} className="cursor-pointer">
                MG
              </label>
              <Input
                className="input-border rounded w-12 px-2"
                disabled={
                  (field.value as unknown as EWebtoonComicsPaymentFormat) !==
                  EWebtoonComicsPaymentFormat.MG
                }
                value={
                  (field.value as unknown as EWebtoonComicsPaymentFormat) ===
                  EWebtoonComicsPaymentFormat.MG
                    ? ""
                    : ""
                }
                onChange={(e) => handleChangePaymentFormatStat(e, EWebtoonComicsPaymentFormat.MG)}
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
                checked={
                  (field.value as unknown as EWebtoonComicsPaymentFormat) ===
                  EWebtoonComicsPaymentFormat.RS_MG
                }
                className="w-5 h-5 cursor-pointer"
              />
              <label htmlFor={EWebtoonComicsPaymentFormat.RS_MG} className="cursor-pointer">
                MG + RS
              </label>
              <div className="flex items-center gap-1">
                <Input
                  className="input-border rounded w-12 px-2"
                  disabled={
                    (field.value as unknown as EWebtoonComicsPaymentFormat) !==
                    EWebtoonComicsPaymentFormat.RS_MG
                  }
                  value={
                    (field.value as unknown as EWebtoonComicsPaymentFormat) ===
                    EWebtoonComicsPaymentFormat.RS_MG
                      ? ""
                      : ""
                  }
                  onChange={(e) => handleChangePaymentFormatStat(e, EWebtoonComicsPaymentFormat.MG)}
                  onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
                />
                .
                <Input
                  className="input-border rounded w-12 px-2"
                  disabled={
                    (field.value as unknown as EWebtoonComicsPaymentFormat) !==
                    EWebtoonComicsPaymentFormat.RS_MG
                  }
                  value={
                    (field.value as unknown as EWebtoonComicsPaymentFormat) ===
                    EWebtoonComicsPaymentFormat.RS_MG
                      ? ""
                      : ""
                  }
                  onChange={(e) => handleChangePaymentFormatStat(e, EWebtoonComicsPaymentFormat.RS)}
                  onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
                />
                %
              </div>
            </div>
          </div>
          {error && <p className="text-red-400">{error.message}</p>}
        </>
      )}
    />
  );
};

export default PaymentFormatField;
