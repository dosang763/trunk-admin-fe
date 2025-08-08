import { BigNumber } from "bignumber.js";
import { RARITY, RARITY_NAME } from "../classes/Character";
import { ACTIVITY_SUBTYPE } from "../features/activityTracking/userTrackingSlice";

export const copyToClipboard = async (text: string) => {
  if ("clipboard" in navigator) {
    return await navigator.clipboard.writeText(text);
  } else {
    return document.execCommand("copy", true, text);
  }
};

export const removeEmptyElementFromObj = (obj: any) => {
  const entries = Object.entries(obj);
  const arrEmptyElement = entries.filter((item) => !item[1]);
  arrEmptyElement.map((item) => {
    delete obj[item[0]];
  });

  return obj;
};

export const scrollToEndOfElement = (id: string) => {
  const element = document.getElementById(id);
  if (!element) return;
  element.scrollBy({ top: 9999, behavior: "smooth" });
};

export const capitalizeFirstLetter = (text: string) => {
  if (!text || (text && text.toLocaleLowerCase() === "null")) return "-";
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const checkOnlyNullOrUndefined = (text: string | number | null | undefined | any) => {
  return !text && text !== 0 ? "-" : text;
};

export const convertRarity = (rarity: RARITY) => {
  switch (rarity) {
    case RARITY.COMMON:
      return RARITY_NAME.COMMON;
    case RARITY.RARE:
      return RARITY_NAME.RARE;
    case RARITY.UNIQUE:
      return RARITY_NAME.UNIQUE;
    case RARITY.HEROIC:
      return RARITY_NAME.HEROIC;
    case RARITY.LEGENDARY:
      return RARITY_NAME.LEGENDARY;
    default:
      return "";
  }
};

export const convertClassification = (
  subType: ACTIVITY_SUBTYPE,
  type: string,
  adminName?: string
) => {
  if (!adminName) return "-";
  switch (subType) {
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_HP:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_SRT:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_SGT:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_STAMINA:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_CHARACTER:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_EQUIPMENT:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_BADGE:
      return `earning (admin_${adminName})`;
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_HP:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_SRT:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_SGT:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_STAMINA:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_CHARACTER:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_EQUIPMENT:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_BADGE:
      return `spending (admin_${adminName})`;
    default:
      return type;
  }
};

export const get: any = (object: Record<string | number, any>, path: string, defaultValue = {}) =>
  path
    .split(/[\.\[\]\'\"]/)
    .filter((p) => p)
    .reduce((o, p) => (o ? o[p] : defaultValue), object);

export const isValidIntegerNumber = (value: string) => {
  if (value === "") return true;
  return /^\d+$/.test(value);
};

export function validateRequiredFields(obj: Record<string, any>): boolean {
  return Object.values(obj).every(
    (value) =>
      value !== undefined && value !== null && !(typeof value === "string" && value.trim() === "")
  );
}

export function sortedImageUrl(list: string[]) {
  return [...list].sort((a, b) => {
    const getLeadingNumber = (url: string) =>
      parseInt(url.split("/").pop()?.split("_")[0] ?? "0", 10);

    return getLeadingNumber(a) - getLeadingNumber(b);
  });
}

const a = {
  date: "2025-07-17",
  freeEpisodeViews: {
    adult: 34,
    nonAdult: 0,
  },
  paidEpisodeReads: {
    adult: 4,
    nonAdult: 0,
  },
  combinedBySection: {
    adult: 38,
    nonAdult: 0,
  },
  totalCombined: 38,
  id: 1,
};

export const sum = (...args: (number | string)[]) => {
  return args.reduce((a, b) => new BigNumber(a).plus(new BigNumber(b)).toNumber(), 0);
};
export const formatIntBalance = (num: string | number, decimal = 4, fillZero = 0) => {
  let balanceSplit = String(num).split(".");

  balanceSplit[1] = balanceSplit.length > 1 ? balanceSplit[1].slice(0, decimal) : "0";
  num = new BigNumber(`${balanceSplit[0]}.${balanceSplit[1]}`).toFixed();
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
