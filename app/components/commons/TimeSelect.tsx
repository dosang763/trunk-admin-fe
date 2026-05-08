import { ETimeType } from "../../classes/Character";
import SelectBox from "../bases/SelectBox";

type Props = {
  defaultValue?: string;
  onChangeHandler: (value: string) => void;
};

const TimeSelect = ({ defaultValue, onChangeHandler }: Props) => {
  const timeOption = [
    {
      label: "Minutes",
      value: ETimeType.MINUTE,
    },
    {
      label: "Second",
      value: ETimeType.SECOND,
    },
  ];

  return (
    <SelectBox
      defaultValue={defaultValue ? defaultValue : timeOption[0].value}
      onChange={(value) => onChangeHandler(value as string)}
      options={timeOption}
    />
  );
};

export default TimeSelect;
