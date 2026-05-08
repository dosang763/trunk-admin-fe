export function roundNumber(num: number, precision = 0) {
  const m = Number((Math.abs(num) * 10 ** precision).toPrecision(15));
  return (Math.round(m) / 10 ** precision) * Math.sign(num);
}

export function separator(number: string | number) {
  const str = number.toString().split(".");
  str[0] = str[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return str.join(".");
}

export const convertStringToNumber = (value: string) => {
  return value.toString().length === 0 ? "" : Number(value);
};

export function deseparator(number: string | number) {
  return number.toString().replaceAll(",", "");
}
export const deFormatCommaNumber = (value: string | number) => {
  return value.toString().replaceAll(",", "");
};
export const formatCommaNumber = (value: string | number) => {
  const number = value.toString();

  if (number === ".") return "";

  if (number.split(".").length > 1) {
    return (
      convertStringToNumber(number.split(".")[0])
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
      "." +
      number.split(".")[1]
    );
  } else {
    return convertStringToNumber(number.split(".")[0])
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
};
