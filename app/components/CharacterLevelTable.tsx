import BigNumber from "bignumber.js";
import React, { useCallback, useEffect } from "react";
import { LIST_CLASS, LIST_CLASS_OBJ, isCharacterLevelKey } from "../classes/Character";
import {
  characterLevelActions,
  characterLevelAsyncActions,
} from "../features/configuration/characterLevelConfigurationSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { convertArrayType, convertObjectType } from "../utils/array";
import { deFormatCommaNumber, formatCommaNumber } from "../utils/number";
import { isEmpty } from "../utils/validate";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import TimeSelect from "./commons/TimeSelect";
import ArrowIcon from "./icons/ArrowIcon";

const REGEX = /^(\d{0,4})(\.\d{0,2})?$/;
const INTEGER_REGEX = /^\d{0,4}$/;

function CharacterLevelTable() {
  const dispatch = useAppDispatch();
  const { firstUpdateList, list, maxLevel, isErrorMaxLevel } = useAppSelector(
    (state) => state.characterLevelConfiguration,
  );

  const validateInputCharacterLevel = useCallback(
    (value: string | number, type?: string | null) => {
      if (type === "decimal") {
        return value.toString().match(REGEX);
      }
      return value.toString().match(INTEGER_REGEX);
    },
    [],
  );

  const onInputChangedHandler = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      const key = target.getAttribute("data-key") || "";
      const textType = target.getAttribute("data-type" || "");
      const value = deFormatCommaNumber(target.value);

      if (!isCharacterLevelKey(key) || !validateInputCharacterLevel(value, textType)) return;
      if (isNaN(index)) return;

      let listEarning: LIST_CLASS_OBJ[] = [];
      const isEarningKey = key === "earningMultiplier";
      if (isEarningKey) {
        const cloneList = JSON.parse(JSON.stringify(list));
        const index2 = +(target.getAttribute("data-index-2") || "");
        cloneList[index].earningMultiplier[index2].value = value;
        listEarning = [...cloneList[index].earningMultiplier];
      }

      //convert arraytype
      const newList = convertArrayType(list, index, key, isEarningKey ? listEarning : value);
      dispatch(characterLevelActions.setCharacter(newList));
    },
    [dispatch, list, validateInputCharacterLevel],
  );

  const onInputBluredHandler = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      const key = target.getAttribute("data-key") || "";
      const value = isEmpty(target.value) ? "" : parseFloat(deFormatCommaNumber(target.value));

      if (!isCharacterLevelKey(key)) return;
      if (isNaN(index)) return;
      let newList;
      //Empty -> reset to original data
      if (isEmpty(value) && index < firstUpdateList.length) {
        newList = convertArrayType(list, index, key, firstUpdateList[index][key]);
        dispatch(characterLevelActions.setCharacter(newList));
      }
      //If  not empty -> format number 2.30 -> 2.3 etc..
      if (!isEmpty(value)) {
        newList = convertArrayType(list, index, key, value);
        dispatch(characterLevelActions.setCharacter(newList));
      }
      //convert arraytype
    },
    [dispatch, firstUpdateList, list],
  );

  const onSelectedHandler = useCallback(
    (index: number, key: string, value: string | number) => {
      if (!isCharacterLevelKey(key)) return;
      //Remove function unlocked to default if this appears in other items
      const newList = list.map((item, i) => {
        if (Number(value) < 5 && i !== index && item[key] === value) {
          return convertObjectType(item, key, "5");
        } else if (Number(value) <= 5 && i == index) {
          return convertObjectType(item, key, value);
        } else if (key === "levelingTimeType" && i === index) {
          return convertObjectType(item, key, value as string);
        } else {
          return item;
        }
      });
      dispatch(characterLevelActions.setCharacter(newList));
    },
    [dispatch, list],
  );

  const onMaxValueChangedHandler = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newMaxLevel = e.currentTarget.value;
      if (!validateInputCharacterLevel(newMaxLevel)) return;
      dispatch(characterLevelActions.setMaxLevel(Number(newMaxLevel)));
    },
    [dispatch, validateInputCharacterLevel],
  );

  const onMaxValueBluredHandler = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newMaxLevel = e.currentTarget.value;
      if (!validateInputCharacterLevel(newMaxLevel)) return;
      dispatch(
        characterLevelActions.setMaxLevelWithValidate(Number(+newMaxLevel > 20 ? 20 : newMaxLevel)),
      );
    },
    [dispatch, validateInputCharacterLevel],
  );

  useEffect(() => {
    dispatch(characterLevelAsyncActions.fetchCharacterLevel());
  }, [dispatch]);

  return (
    <div className="flex flex-col ">
      <div className="flex gap-2 items-center mb-[5px]">
        <p className="text-sm text-[#171717]/50">Max level</p>
        <Input
          value={maxLevel}
          onChange={onMaxValueChangedHandler}
          onBlur={onMaxValueBluredHandler}
          className={`${
            isErrorMaxLevel ? "border-[#EE312F]" : ""
          } input-sm input-border w-[90px] justify-center text-center`}
        />
      </div>
      <label className="text-[14px] leading-[20px] text-[#171717]/50 font-normal mb-5">
        *Max level of character is 20
      </label>
      <div className="max-h-[55vh] overflow-auto overscroll-contain">
        <div className="flex flex-col items-stretch border rounded-xl font-semibold overflow-auto overflow-x-scroll scrollbar-thin text-center">
          <div className="grid border-grid grid-cols-character-col-2 gap-[1px] text-sm text-[#171717]/50">
            <div className="py-2 row-span-2 flex items-center justify-center bg-[#171717]/[0.03]">
              Level
            </div>
            <div className="py-2 col-span-2 flex items-center justify-center bg-[#171717]/[0.03]">
              Level up cost
            </div>
            <div className="py-2 row-span-2 flex items-center justify-center bg-[#171717]/[0.03]">
              Default Max earning per day
            </div>
            <div className="py-2 row-span-2 bg-[#171717]/[0.03] flex items-center justify-center">
              Class
            </div>
            <div className="py-2 row-span-2 flex items-center justify-center bg-[#171717]/[0.03]">
              Earning Multiplier
            </div>
            <div className="py-2 row-span-2 flex items-center justify-center bg-[#171717]/[0.03]">
              Adjusted Max earning per day
            </div>
            <div className="py-2 row-span-2 flex items-center justify-center bg-[#171717]/[0.03]">
              Leveling time
            </div>
            <div className="py-2 row-span-2 flex items-center justify-center bg-[#171717]/[0.03]">
              Function Unlocked
            </div>
            <div className="py-2 bg-[#171717]/[0.03]">EP</div>
            <div className="py-2 bg-[#171717]/[0.03]">FLKZ</div>
          </div>
          {list.map((it, i) => {
            return (
              <div key={i} className="grid border-grid grid-cols-character-col-2 gap-[1px]">
                <div className="flex items-center justify-center gap-1 px-5 py-5">
                  {i > 0 ? (
                    <>
                      <div>{it.level - 1} </div>
                      <div className="w-[16px] h-[16px]">
                        <ArrowIcon />
                      </div>
                      <div>{it.level}</div>
                    </>
                  ) : (
                    <div>{it.level}</div>
                  )}
                </div>
                {i > 0 ? (
                  <>
                    <div className="flex items-center gap-2 px-5 py-5 justify-center">
                      <Input
                        data-index={i}
                        data-key="rtCost"
                        data-type="decimal"
                        onChange={onInputChangedHandler}
                        onBlur={onInputBluredHandler}
                        value={formatCommaNumber(it.rtCost)}
                        className="input-sm input-border w-[95px] justify-center text-center "
                      />
                    </div>
                  </>
                ) : (
                  <div className="col-span-1"></div>
                )}
                {i > 0 ? (
                  <>
                    <div className="flex items-center gap-2 px-5 py-5 justify-center">
                      <Input
                        data-index={i}
                        data-key="gtCost"
                        data-type="decimal"
                        onChange={onInputChangedHandler}
                        onBlur={onInputBluredHandler}
                        value={formatCommaNumber(it.gtCost)}
                        className="input-sm input-border w-[95px] justify-center text-center "
                      />
                    </div>
                  </>
                ) : (
                  <div className="col-span-1"></div>
                )}
                <div className="flex items-center gap-2 px-5 py-5 justify-center">
                  <Input
                    data-index={i}
                    // data-key={
                    //     i === list.length - 1
                    //         ? "maxGtEarningPerDay"
                    //         : "maxRtEarningPerDay"
                    // }
                    data-key="maxRtEarningPerDay"
                    data-type="decimal"
                    onChange={onInputChangedHandler}
                    onBlur={onInputBluredHandler}
                    // value={formatCommaNumber(
                    //     i === list.length - 1
                    //         ? it.maxGtEarningPerDay
                    //         : it.maxRtEarningPerDay
                    // )}
                    value={formatCommaNumber(it.maxRtEarningPerDay)}
                    className="input-sm input-border w-[95px] justify-center text-center "
                  />
                  {/* <p>{i === list.length - 1 ? "FLKZ" : "EP"}</p> */}
                  <p>EP</p>
                </div>
                <div className="flex flex-col items-center gap-2 justify-center">
                  {LIST_CLASS.map((classItem) => {
                    return (
                      <div
                        key={classItem}
                        className="px-5 py-5 w-full border-b-[1px] border-b-[#1717171a]"
                      >
                        {classItem}
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-col items-center gap-2 justify-center">
                  {it.earningMultiplier.map((earning, index: number) => {
                    return (
                      <div
                        key={earning.type}
                        className="px-5 py-3 w-full border-b-[1px] border-b-[#1717171a]"
                      >
                        <Input
                          data-index={i}
                          data-index-2={index}
                          data-key="earningMultiplier"
                          data-type="decimal"
                          onChange={onInputChangedHandler}
                          // onBlur={onInputBluredHandler}
                          value={formatCommaNumber(earning.value)}
                          className="input-sm input-border w-[95px] justify-center text-center "
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-col items-center gap-2 justify-center">
                  {it.earningMultiplier.map((earning) => {
                    return (
                      <div
                        key={earning.type}
                        className="px-5 py-3 w-full border-b-[1px] border-b-[#1717171a]"
                      >
                        <Input
                          data-index={i}
                          readOnly={true}
                          data-type="decimal"
                          onChange={onInputChangedHandler}
                          onBlur={onInputBluredHandler}
                          value={formatCommaNumber(
                            new BigNumber(earning.value ? earning.value : 0)
                              .multipliedBy(it.maxRtEarningPerDay ? it.maxRtEarningPerDay : 0)
                              .toFixed(),
                          )}
                          className="input-sm input-border w-[95px] justify-center text-center "
                        />
                      </div>
                    );
                  })}
                </div>
                {i > 0 ? (
                  <div className="flex items-center gap-2 px-5 py-5 justify-center">
                    <Input
                      data-index={i}
                      data-key="levelingTime"
                      onChange={onInputChangedHandler}
                      onBlur={onInputBluredHandler}
                      value={formatCommaNumber(it.levelingTime)}
                      className="input-sm input-border w-[90px] justify-center text-center "
                    />
                    <TimeSelect
                      defaultValue={it.levelingTimeType}
                      onChangeHandler={(value) => onSelectedHandler(i, "levelingTimeType", value)}
                    />
                    {/* <p>seconds</p> */}
                  </div>
                ) : (
                  <div className="col-span-1"></div>
                )}
                <div className="flex items-center px-5 py-5 justify-center">
                  <SelectBox
                    defaultValue={it.functionUnlocked}
                    onChange={(value) => onSelectedHandler(i, "functionUnlocked", value)}
                    data-key
                    options={[
                      { label: "Mint new character", value: "0" },
                      { label: "Unlock hat slot", value: "1" },
                      { label: "Unlock glass slot", value: "2" },
                      { label: "Unlock ring slot", value: "3" },
                      { label: "Unlock medicine slot", value: "4" },
                      { label: "None", value: "5" },
                    ]}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CharacterLevelTable;
