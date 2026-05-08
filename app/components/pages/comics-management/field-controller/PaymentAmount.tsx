import { Control, Controller, useWatch } from "react-hook-form";
import { Input } from "@/app/components/bases/Input";
import { EpisodeForm } from "@/app/features/content/comic/comicType";
import classNames from "classnames";
import { PAYMENT_TYPE } from "@/app/utils/enum";
import { REG_EXP } from "@/app/constants/constant";

interface PaymentAmountProps {
  name: keyof EpisodeForm;
  control: Control<EpisodeForm>;
}

const PaymentAmount = ({ control }: PaymentAmountProps) => {
  const paymentTypeValue = useWatch({ control, name: "paymentType" });
  return (
    <Controller
      name="paymentAmount"
      control={control}
      rules={{
        required: paymentTypeValue !== PAYMENT_TYPE.FREE && "The field is required",
        validate: {
          greaterThan0: (value) => {
            if (paymentTypeValue === PAYMENT_TYPE.FREE) return;
            return Number(value) < 1 ? "Amount must be greater than 0" : undefined;
          },
        },
      }}
      render={({ field: { onChange, value, ...field }, fieldState: { error } }) => (
        <>
          <Input
            {...field}
            type="number"
            step="0.01"
            min="0"
            value={value as number}
            onChange={(e) => {
              const value = e.target.value;
              if (value !== "" && (!REG_EXP.DECIMAL_NUMBER.test(value) || value === ".")) return;

              onChange(value);
            }}
            className={classNames("input-border input-sm w-1/2", error && "!border-red-400")}
            disabled={paymentTypeValue === PAYMENT_TYPE.FREE}
          />
          {error && <p className="text-red-400">{error.message}</p>}
        </>
      )}
    />
  );
};

export default PaymentAmount;
