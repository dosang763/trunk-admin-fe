import { Control, Controller } from "react-hook-form";
import { Input } from "@/app/components/bases/Input";
import { EpisodeForm } from "@/app/features/content/comic/comicType";
import { PAYMENT_TYPE } from "@/app/utils/enum";

interface UserPaymentTypeProps {
  name: keyof EpisodeForm;
  control: Control<EpisodeForm>;
}

const UserPaymentType = ({ control }: UserPaymentTypeProps) => {
  return (
    <Controller
      name="paymentType"
      control={control}
      render={({ field }) => (
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-2">
            <Input
              id="Free"
              {...field}
              type="radio"
              value={PAYMENT_TYPE.FREE}
              checked={field.value === PAYMENT_TYPE.FREE}
              // onClick={() => handleClickPaymentType(PAYMENT_TYPE.FREE)}
              className="w-5 h-5 cursor-pointer"
            />
            <label htmlFor="Free" className="cursor-pointer">
              Free
            </label>
          </div>
          <div className="flex items-center gap-2">
            <Input
              id="KRW"
              {...field}
              type="radio"
              value={PAYMENT_TYPE.PAID}
              checked={field.value === PAYMENT_TYPE.PAID}
              // onClick={() => handleClickPaymentType(EWebtoonEpisodePaymentType.GT)}
              className="w-5 h-5 cursor-pointer"
            />
            <label htmlFor="KRW" className="cursor-pointer">
              Subscribe
            </label>
          </div>
        </div>
      )}
    />
  );
};

export default UserPaymentType;
