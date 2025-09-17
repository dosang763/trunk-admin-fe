import { Control, Controller } from "react-hook-form";
import { EpisodeForm } from "@/app/features/content/comic/comicType";
import { Input } from "@/app/components/bases/Input";

interface NoneUserViewCheckboxProps {
  name: keyof EpisodeForm;
  control: Control<EpisodeForm>;
}

const NoneUserViewCheckbox = ({ control }: NoneUserViewCheckboxProps) => {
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
            // disabled={getValues("paymentType") !== EWebtoonEpisodePaymentType.FREE}
          />
        </div>
      )}
    />
  );
};

export default NoneUserViewCheckbox;
