export type TCharacterRawData = {
  id: number;
  rarity: string;
  maximumEndurance: number;
  maximumFocus: number;
  maximumLuck: number;
  maximumMemory: number;
  minimumEndurance: number;
  minimumFocus: number;
  minimumLuck: number;
  minimumMemory: number;
  createdAt: string;
  updatedAt: string;
  itemImageUrls: { url?: string; thumbnailUrl: string }[];
};

export interface ICharacterData {
  id?: number;
  maximumEndurance: number;
  maximumFocus: number;
  maximumLuck: number;
  maximumMemory: number;
  minimumEndurance: number;
  minimumFocus: number;
  minimumLuck: number;
  minimumMemory: number;
  rarity: string;
  itemImageUrls: { url?: string; thumbnailUrl: string }[];
}

export type TRemoveCharacterImage = {
  index: number;
  url: string;
};

export const CHARACTER_ATTRIBUTE_KEYS = [
  "id",
  "maximumFocus",
  "maximumLuck",
  "maximumMemory",
  "maximumEndurance",
  "minimumEndurance",
  "minimumFocus",
  "minimumLuck",
  "minimumMemory",
  "rarity",
  "itemImageUrls",
  "type",
];
export const isCharacterAttributeKey = (value: string): value is keyof ICharacterData => {
  return CHARACTER_ATTRIBUTE_KEYS.includes(value);
};
export const mapCharacterData = (raw: TCharacterRawData): ICharacterData => {
  return {
    id: raw.id,
    maximumEndurance: raw.maximumEndurance,
    maximumFocus: raw.maximumFocus,
    maximumLuck: raw.maximumLuck,
    maximumMemory: raw.maximumMemory,
    minimumEndurance: raw.minimumEndurance,
    minimumFocus: raw.minimumFocus,
    minimumLuck: raw.minimumLuck,
    minimumMemory: raw.minimumMemory,
    rarity: raw.rarity,
    itemImageUrls: raw.itemImageUrls,
  };
};

export type TCharacterLevelRawData = {
  id: number;
  level: number;
  rtCost: number;
  gtCost: number;
  maxRtEarningPerDay: number;
  maxGtEarningPerDay: number;
  levelingTime: number;
  functionUnlocked: string;
  createdAt: string;
  updatedAt: string;
  earningMultiplier: number[] | string[];
  levelingTimeType: string;
};

export type TCharacterLevelData = {
  id?: number | string;
  level: number;
  rtCost: number;
  gtCost: number;
  maxRtEarningPerDay: number;
  maxGtEarningPerDay: number;
  levelingTime: number;
  functionUnlocked: string;
  earningMultiplier: LIST_CLASS_OBJ[];
  levelingTimeType: string;
};

export type TCharacterOptionData = {
  id?: number | string;
  level: number;
  rtCost: number;
  gtCost: number;
  maxRtEarningPerDay: number;
  maxGtEarningPerDay: number;
  levelingTime: number;
  functionUnlocked: string;
  earningMultiplier: number[] | string[];
  levelingTimeType: string;
};
export const CHARACTER_LEVEL_KEY = [
  "level",
  "rtCost",
  "gtCost",
  "maxRtEarningPerDay",
  "maxGtEarningPerDay",
  "levelingTime",
  "functionUnlocked",
  "earningMultiplier",
  "levelingTimeType",
];

export const isCharacterLevelKey = (value: string): value is keyof TCharacterLevelData => {
  return CHARACTER_LEVEL_KEY.includes(value);
};

export const mapCharacterLevelData = (raw: TCharacterLevelData): TCharacterLevelData => {
  return {
    id: raw.id,
    level: raw.level,
    rtCost: raw.rtCost,
    gtCost: raw.gtCost,
    maxRtEarningPerDay: raw.maxRtEarningPerDay,
    maxGtEarningPerDay: raw.maxGtEarningPerDay,
    levelingTime: raw.levelingTime,
    functionUnlocked: raw.functionUnlocked,
    earningMultiplier: raw.earningMultiplier,
    levelingTimeType: raw.levelingTimeType,
  };
};

export enum RARITY {
  COMMON = "0",
  RARE = "1",
  UNIQUE = "2",
  HEROIC = "3",
  LEGENDARY = "4",
}

export const RARITY_NAME = {
  COMMON: "Common",
  RARE: "Rare",
  UNIQUE: "Unique",
  HEROIC: "Heroic",
  LEGENDARY: "Legendary",
};

export const LIST_CLASS = [
  RARITY_NAME.COMMON,
  RARITY_NAME.RARE,
  RARITY_NAME.UNIQUE,
  RARITY_NAME.HEROIC,
  RARITY_NAME.LEGENDARY,
];

export type LIST_CLASS_OBJ = {
  type: string;
  value: number | string;
};

export const LEVEL_NAME = {
  LEVEL_1: "Level 1",
  LEVEL_2: "Level 2",
  LEVEL_3: "Level 3",
  LEVEL_4: "Level 4",
  LEVEL_5: "Level 5",
};

export enum SLOT {
  HAT = "0",
  GLASS = "1",
  CLOTHES = "2",
  RING = "3",
}

export enum ETimeType {
  SECOND = "second",
  MINUTE = "minute",
}

export enum TOKEN_TYPE {
  EP = "0",
  FLKZ = "1",
}

export type TNftStatus =
  | "none"
  | "withdraw"
  | "claim"
  | "on_sale"
  | "level_up"
  | "be_used"
  | "disuse";
