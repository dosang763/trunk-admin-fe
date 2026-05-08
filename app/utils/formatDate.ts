import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

// export const formatDate = (date: string, is12HourFormat = false) => {
//   const localTimezone = dayjs.tz.guess();
//   const format = is12HourFormat ? "YYYY-MM-DD HH:mm:ss A" : "YYYY-MM-DD HH:mm:ss";
//   return dayjs(date).tz(localTimezone).format(format);
// };

export function formatDate(
  date: string,
  dateFormat: string = "YYYY/MM/DD  hh:mm A",
  useUTC: boolean = false
) {
  if (useUTC) {
    return dayjs.utc(date).format(dateFormat);
  }
  const localTimezone = dayjs.tz.guess();
  return dayjs(date).tz(localTimezone).format(dateFormat);
}

export function formatDateByTimestamp(
  time: number,
  dateFormat: string = "YYYY/MM/DD  hh:mm A",
  useUTC: boolean = false
) {
  if (useUTC) {
    return dayjs.unix(time).utc().format(dateFormat);
  }
  const localTimezone = dayjs.tz.guess();
  return dayjs.unix(time).tz(localTimezone).format(dateFormat);
}
