import { BigNumber as BN } from "bignumber.js";
import { BigNumber, ethers } from "ethers";
import { WITHDRAW_STATUS } from "../features/activityTracking/userTrackingSlice";

// Shorten address
export function shortenAddress(string: string, start?: number, end?: number): string {
  if (typeof string !== "string") return "";
  return (string.slice(0, start || 6) + "..." + string.slice(-(end || 4))).toLowerCase();
}

export const formatIntBalance = (num: string | number, decimal = 4, fillZero = 0) => {
  let balanceSplit = String(num).split(".");

  balanceSplit[1] = balanceSplit.length > 1 ? balanceSplit[1].slice(0, decimal) : "0";
  num = new BN(`${balanceSplit[0]}.${balanceSplit[1]}`).toFixed();
  balanceSplit = String(num).split(".");

  if (balanceSplit.length === 1 || balanceSplit[1] === "0") {
    const formatter = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: fillZero,
    });

    return formatter.format(Number(balanceSplit[0]) || 0);
  } else {
    const formatter = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
    });
    return `${formatter.format(Number(balanceSplit[0]))}.${balanceSplit[1]}`;
  }
};

export function toFixedDecimal(val: string | number, decimals = 18): string {
  val = String(val);
  const split = val.split(".");
  if (split.length > 1) {
    if (decimals) {
      return split[0] + "." + split[1].substr(0, decimals);
    } else {
      return split[0];
    }
  } else {
    return val;
  }
}

export const formatBalance = (value: ethers.BigNumberish, decimals = 18, maxFraction = 0) => {
  let formatted = ethers.utils.formatUnits(
    Number(value) ? toFixedDecimal(new BN(value.toString()).toFixed(), 0) : BigNumber.from("0"),
    decimals
  );
  formatted = new BN(formatted).toFixed();

  if (maxFraction > 0) {
    const split = formatted.split(".");
    if (split.length > 1) {
      return split[0] + "." + split[1].substr(0, maxFraction);
    }
  }
  return formatted;
};

export const shortenString = (str: string, maxLength = 30, isNumber?: boolean) => {
  if (!str) return "";
  if (str.length > maxLength) {
    if (isNumber) {
      const replaceAll = str.replaceAll(",", "");
      let num = replaceAll.slice(0, maxLength);
      if (num.includes(".")) {
        num = replaceAll.slice(0, maxLength + 1);
      }
      return `${formatIntBalance(num)}...`;
    }
    return `${str.slice(0, maxLength)}...`;
  }
  return str;
};

export const convertToHTML = (text: string) => {
  return {
    __html: text,
  };
};

export const convertDateNumber = (number: string | number) => {
  return +number < 10 ? `0${number}` : number;
};

export const convertWithdrawStatus = (text: string) => {
  if (!text) return "-";
  switch (text) {
    case WITHDRAW_STATUS.PENDING:
      return "Approved";
    case WITHDRAW_STATUS.APPROVED:
      return "Approved";
    case WITHDRAW_STATUS.REJECTED:
      return "Rejected";
    case WITHDRAW_STATUS.DONE:
      return "Approved";
    case WITHDRAW_STATUS.CANCEL:
      return "Cancel";
    default:
      return "-";
  }
};

export const convertWithdrawStatusWebtoonAuthor = (text: string) => {
  if (!text) return "-";
  switch (text) {
    case WITHDRAW_STATUS.PENDING:
      return "Approved";
    case WITHDRAW_STATUS.APPROVED:
      return "Approved";
    case WITHDRAW_STATUS.REJECTED:
      return "Rejected";
    case WITHDRAW_STATUS.DONE:
      return "Complete";
    case WITHDRAW_STATUS.CANCEL:
      return "Cancel";
    default:
      return "-";
  }
};

export const roundToNearestEightAndValidate = (num: number, max: number, min: number): number => {
  if (num <= 0) return 8; // If 0 or negative, return minimum valid value
  const rounded = Math.round(num / 8) * 8;
  return Math.min(max, Math.max(min, rounded));
};

export const formatPercentage = (value: number, decimalPlaces: number = 2): string => {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(value);
};

// Convert OS code to display text
// Accepts various OS codes and returns a human-friendly label.
export const convertOsToText = (value?: string): string => {
  if (!value) return "-";
  const os = String(value).toLowerCase();
  switch (os) {
    case "ios":
      return "iOS";
    case "android":
      return "Android";
    case "windows":
      return "Windows";
    case "macos":
      return "macOS";
    case "linux":
      return "Linux";
    default:
      return String(value);
  }
};

// Convert presence (array length/number/boolean) to "o"/"x"
// Returns "o" if has content/presence, otherwise "x".
export const convertPresenceToOX = (value?: unknown): string => {
  if (Array.isArray(value)) return value.length > 0 ? "o" : "x";
  if (typeof value === "number") return value > 0 ? "o" : "x";
  if (typeof value === "boolean") return value ? "o" : "x";
  if (value == null) return "x";
  // For other types (e.g., object/string), treat truthy as presence
  return value ? "o" : "x";
};
