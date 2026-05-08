import { TDatePicker } from "../components/UserActivityTrackingComponent";
import moment from "moment";

export const formaSecondToMinute = (value: number) => {
  if (value < 0) return "00:00";
  const time = Math.floor(value);
  const minute = Math.floor(time / 60);
  const second = time - minute * 60;
  return `${minute < 10 ? `0${minute}` : minute}:${second < 10 ? `0${second}` : second}`;
};

export const fromDatePicker = (filter: { toTime: string; fromTime: string }): TDatePicker => {
  return {
    minValue: moment("0000-01-01").valueOf(),
    minDate: moment("0000-01-01").format("YYYY-MM-DD"),
    maxValue: filter.toTime ? moment(filter.toTime).valueOf() : moment().valueOf(),
    maxDate: filter.toTime
      ? moment(filter.toTime).format("YYYY-MM-DD")
      : moment().format("YYYY-MM-DD"),
  };
};

export const toDatePicker = (filter: { toTime: string; fromTime: string }): TDatePicker => {
  return {
    minValue: moment(filter.fromTime).valueOf(),
    minDate: moment(filter.fromTime).format("YYYY-MM-DD"),
    maxValue: moment().valueOf(),
    maxDate: moment().format("YYYY-MM-DD"),
  };
};
