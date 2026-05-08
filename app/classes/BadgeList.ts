export type TBadgeListRawData = {
  id: number;
  name: string;
  imageUrl: string;
  thumbnailUrl: string;
  requirementAmount: number;
  requirementType: string;
  benefitAmount: number;
  benefitType: string;
  claimCost: number;
  costToken: string;
  status: number;
};

export type TBadgeListData = {
  id?: number | string;
  name: string;
  imageUrl: string;
  thumbnailUrl: string;
  requirementAmount: number;
  requirementType: string;
  benefitAmount: number;
  benefitType: string;
  claimCost: number;
  costToken: string;
};

export type TDeleteBadge = number | string | undefined;

export const BADGE_LIST_KEYS = [
  "id",
  "name",
  "imageUrl",
  "requirementAmount",
  "requirementType",
  "benefitAmount",
  "benefitType",
  "claimCost",
  "costToken",
];
export const isBadgeListKey = (value: string): value is keyof TBadgeListData => {
  return BADGE_LIST_KEYS.includes(value);
};
export const mapBadgeListData = (raw: TBadgeListRawData): TBadgeListData => {
  return {
    id: raw.id,
    name: raw.name,
    imageUrl: raw.imageUrl,
    thumbnailUrl: raw.thumbnailUrl,
    requirementAmount: raw.requirementAmount,
    requirementType: raw.requirementType,
    benefitAmount: raw.benefitAmount,
    benefitType: raw.benefitType,
    claimCost: raw.claimCost,
    costToken: raw.costToken,
  };
};
