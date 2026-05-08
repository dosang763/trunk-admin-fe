import { Input } from "@/app/components/bases/Input";
import { EpisodeForm } from "@/app/features/content/comic/comicType";
import { PAYMENT_TYPE } from "@/app/utils/enum";
import { useEffect } from "react";
import { Control, Controller, useFormContext, useWatch } from "react-hook-form";

interface NoneUserViewCheckboxProps {
  name: keyof EpisodeForm;
  control: Control<EpisodeForm>;
}

const NoneUserViewCheckbox = ({ control }: NoneUserViewCheckboxProps) => {
  const paymentType = useWatch({ control, name: "paymentType" });

  const { setValue } = useFormContext<EpisodeForm>();
  useEffect(() => {
    if (paymentType === PAYMENT_TYPE.PAID) {
      setValue("noneUserViewing", false);
    }
  }, [paymentType]);

  return (
    <Controller
      name="noneUserViewing"
      control={control}
      render={({ field: { value, ...field }, fieldState: { error } }) => (
        <div className="flex items-center gap-10">
          <Input
            {...field}
            type="checkbox"
            className="w-5 h-5 cursor-pointer"
            checked={value ?? false}
            disabled={paymentType === PAYMENT_TYPE.PAID}
          />
        </div>
      )}
    />
  );
};

export default NoneUserViewCheckbox;
