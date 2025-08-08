import BigNumber from "bignumber.js";
import { DEFAULT_DECIMAL, LANG_DEFAULT } from "./utils";
export const decimalToken = 1e18;

export const getLocaleSeparators = () => {
  const locale = localStorage.getItem("LANG") || navigator.language || "en-US";

  const testNumber = 1000.1;
  const formattedNumber = new Intl.NumberFormat(locale).format(testNumber);

  const thousandSeparator = formattedNumber[1];
  // const decimalSeparator = formattedNumber[5];
  let decimalSeparator;

  const isIOS =
    typeof navigator !== "undefined" &&
    /iPad|iPhone|iPod/.test(navigator.userAgent);

  if (isIOS) {
    decimalSeparator = ",";
  } else {
    decimalSeparator = ".";
  }

  return { thousandSeparator, decimalSeparator };
};

export function formatNumber(num: string | number) {
  return new BigNumber(num).toFormat(0);
}

export const formatValueNumber = (val: string | number | BigNumber) => {
  return new BigNumber(val).decimalPlaces(9, 1).toString();
};

/**
 * @param num 14324235.545435
 * @returns 14,324,235.545435
 */
export function normalizeAndFormatNumber(num?: string | number) {
  if (!num) return "";
  return new BigNumber(num).toFormat();
}

/**
 * @param num 14324235.545435
 * @param decimalScale 2
 * @returns 14324235.54
 *
 * @default
 * @param num 14324235.545435 | 14324235.000000
 * @param decimalScale
 * @returns 14324235.545435 | 14324235
 */

export function truncateNumber(
  num: string | number,
  decimalScale?: number
): string {
  if (!num) return "";
  if (decimalScale !== undefined) {
    return new BigNumber(num)
      .toFixed(decimalScale, BigNumber.ROUND_DOWN)
      .replace(/\.?0+$/, "");
  }
  return new BigNumber(num).toString();
}

export function replaceOnlyNumber(num: string) {
  return num.replace(/[^0-9.]/g, "");
}

export const formattedNumber = (
  val?: string | number | BigNumber,
  minimumFractionDigits: number = 0,
  maximumFractionDigits: number = 6
) => {
  if (!val || val === "NaN") return 0;
  const value = +formatValueNumber(val);
  return value.toLocaleString(LANG_DEFAULT, {
    minimumFractionDigits,
    maximumFractionDigits,
  });
};

export const formattedApr = (val: string | number | BigNumber) => {
  if (!val || val === "NaN") return 0;
  const value = +formatValueNumber(val);
  return value.toLocaleString(LANG_DEFAULT, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
};

export const formatValueWithTwoDecimal = (
  val: string | number | BigNumber,
  decimal: number = 2
) => {
  if (!val || val === "NaN") return 0;
  const bigNumberVal = new BigNumber(val);
  return bigNumberVal.toFixed(decimal);
};

export const number2KMBT = (val?: string | number, precision = 2) => {
  const num = Number(val);
  if (Number.isNaN(num)) return "0";

  const map = [
    { suffix: "T", threshold: 1e12 },
    { suffix: "B", threshold: 1e9 },
    { suffix: "M", threshold: 1e6 },
    { suffix: "", threshold: 1 },
  ];

  const found = map.find((x) => Math.abs(num) >= x.threshold);
  if (found) {
    const formatted = num / found.threshold;
    if (found.suffix === "") {
      return Math.floor(formatted).toLocaleString(LANG_DEFAULT, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      });
    } else {
      return (
        formatted.toLocaleString(LANG_DEFAULT, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }) + found.suffix
      );
    }
  } else {
    return formattedNumberWithDecimal(val, precision);
  }
};

export const formattedNumberWithDecimal = (
  val?: string | number | BigNumber,
  decimal: number = 2
) => {
  if (!val || val === "NaN") return "0";
  const value = +formatValueWithTwoDecimal(val, decimal);
  return value.toLocaleString(LANG_DEFAULT, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 18,
  });
};

export const roundDownNumber = (val?: string | number | BigNumber) => {
  if (!val || val === "NaN") return "0";
  const value = Math.floor(+formatValueWithTwoDecimal(val, 2));
  return value.toLocaleString(LANG_DEFAULT, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 18,
  });
};

export const formatSmartNumber = (
  val: string | number | BigNumber,
  isPercentage: boolean = false
): string => {
  if (!val || val === "NaN") return "0";

  const bigNumberVal = new BigNumber(val);
  if (bigNumberVal.isNaN()) return "0";

  const locale =
    localStorage.getItem("LANG") || navigator.language || LANG_DEFAULT;

  let decimalPlaces = isPercentage ? 2 : 2;

  if (
    bigNumberVal.isGreaterThanOrEqualTo(-1) &&
    bigNumberVal.isLessThanOrEqualTo(1)
  ) {
    decimalPlaces = DEFAULT_DECIMAL;
  }

  const roundedNumber = bigNumberVal.toFixed(
    decimalPlaces,
    BigNumber.ROUND_DOWN
  );

  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimalPlaces,
    useGrouping: true,
  }).format(parseFloat(roundedNumber));
};
