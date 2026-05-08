import { TCharacterLevelData } from "../classes/Character";

export const convertArrayType = <TObj, TKey extends keyof TObj, TValue extends TObj[TKey]>(
  arr: TObj[],
  index: number,
  key: TKey,
  newValue: TValue,
): TObj[] => {
  const newArr = JSON.parse(JSON.stringify(arr));
  newArr[index][key] = newValue;
  return newArr;
};

export const convertArrayToEmpty = <TObj, TKey extends keyof TObj, TValue extends TObj[TKey]>(
  arr: TObj[],
  newValue: TValue,
): TObj[] => {
  const newArr = JSON.parse(JSON.stringify(arr));

  return newArr.map((item: TObj) => {
    for (const property in item) {
      item[property as keyof typeof item] = newValue;
    }
    return item;
  });
};
export const convertObjectType = <TObj, TKey extends keyof TObj, TValue extends TObj[TKey]>(
  obj: TObj,
  key: TKey,
  newValue: TValue,
) => {
  const newObj = JSON.parse(JSON.stringify(obj));
  newObj[key] = newValue;
  return newObj;
};

export const fillCharacterLevel = (
  length: number,
  startPoint: number,
  exampleData: TCharacterLevelData,
) => {
  const fillArr = Array.from(Array(length)).map((it, i) => ({
    id: Math.random() * 100000 + "fakeID",
    level: startPoint + 1 + i,
    rtCost: exampleData.rtCost,
    gtCost: exampleData.gtCost,
    maxRtEarningPerDay: exampleData.maxRtEarningPerDay,
    maxGtEarningPerDay: exampleData.maxGtEarningPerDay,
    levelingTime: exampleData.levelingTime,
    functionUnlocked: "5",
    earningMultiplier: exampleData.earningMultiplier,
    levelingTimeType: exampleData.levelingTimeType,
  }));
  return fillArr;
};
