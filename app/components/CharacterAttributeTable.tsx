import cn from "classnames";
import React, { useCallback, useEffect } from "react";
import { isCharacterAttributeKey } from "../classes/Character";
import {
  characterAttributeActions,
  characterAttributeAsyncActions,
} from "../features/configuration/characterAttributeConfigurationSlice";
import { modalSliceActions } from "../features/modal/modal";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { convertArrayType } from "../utils/array";
import { deFormatCommaNumber, formatCommaNumber } from "../utils/number";
import { renderNameBasedOnIndex, renderNumberColor } from "../utils/text";
import { INTEGER_REGEX, isEmpty, isEqualZero, isMatchRegex } from "../utils/validate";
import { Input } from "./bases/Input";
import OpenFolderIcon from "./icons/OpenFolderIcon";
import TooltipWrapper from "./TooltipWrapper";

//Refactor regexp later

function CharacterAttributeTable() {
  const dispatch = useAppDispatch();
  const { list, error } = useAppSelector((state) => state.characterAttributeConfiguration);

  const validateInputCharacterAttribute = useCallback((value: number | string) => {
    return isMatchRegex(value, INTEGER_REGEX) && !isEqualZero(value);
  }, []);

  const onChangedHandler = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      const getID = target.getAttribute("data-id") || "";
      const id = isNaN(Number(getID)) ? getID : parseInt(getID);
      const key = target.getAttribute("data-key") || "";

      if (id === error.id && key === error.field) {
        dispatch(characterAttributeActions.resetErrorCharacter());
      }

      const value = deFormatCommaNumber(target.value);
      if (isNaN(index) || !isCharacterAttributeKey(key)) return;
      if (!validateInputCharacterAttribute(value)) return;
      //convert arraytype
      const newList = convertArrayType(list, index, key, value);
      dispatch(characterAttributeActions.setCharacter(newList));
    },
    [dispatch, list, validateInputCharacterAttribute, error.field, error.id],
  );

  const onInputBluredHandler = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      const key = target.getAttribute("data-key") || "";
      const minimumValue = target.getAttribute("data-minimum" || "");
      const maximumValue = target.getAttribute("data-maximum");
      const value = deFormatCommaNumber(target.value);

      if (isNaN(index) || !isCharacterAttributeKey(key)) return;
      let newList = convertArrayType(list, index, key, value);

      if (maximumValue && isEmpty(value)) {
        newList = convertArrayType(list, index, key, 1);
      }

      //If min > max -> update max = min
      if (maximumValue && Number(value) > Number(maximumValue)) {
        const maximumKey = key.replace("minimum", "maximum");
        if (!isCharacterAttributeKey(maximumKey)) return;
        const updateMaximumValueEqualMinimumValue = convertArrayType(
          newList,
          index,
          maximumKey,
          value,
        );
        newList = updateMaximumValueEqualMinimumValue;
      }
      //If max < min or empty  -> update max = min
      if (minimumValue && (Number(value) < Number(minimumValue) || isEmpty(value))) {
        newList = convertArrayType(list, index, key, minimumValue);
      }

      dispatch(characterAttributeActions.setCharacter(newList));
    },
    [dispatch, list],
  );

  const onOpenedIconHandler = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/upload-character-images",
          title: "Character Image Storage",
          propsState: index,
        }),
      );
    },
    [dispatch],
  );

  useEffect(() => {
    dispatch(characterAttributeAsyncActions.fetchCharacterAttribute());
  }, [dispatch]);

  useEffect(() => {
    if (!error.id) return;
    const element = document.querySelector(`[data-id="${error.id}"]`);
    element?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  }, [error]);

  return (
    <div className="flex flex-col items-stretch border rounded-xl">
      <div className="grid border-grid grid-cols-10 gap-[1px] text-sm font-semibold text-[#171717]/50 text-center">
        <div className="py-3 row-span-2 bg-[#171717]/[0.03]"></div>
        <div className="py-3 col-span-4 bg-[#171717]/[0.03]">Minimum Attribute </div>
        <div className="py-3 col-span-4 bg-[#171717]/[0.03]">Maximum Attribute</div>
        <div className="py-3 row-span-2 bg-[#171717]/[0.03] flex items-center justify-center">
          Image
        </div>
        <div className="py-3 bg-white bg-[#171717]/[0.03]">Memory</div>
        <div className="py-3 bg-white bg-[#171717]/[0.03]">Focus</div>
        <div className="py-3 bg-white bg-[#171717]/[0.03]">Luck</div>
        <div className="py-3 bg-white bg-[#171717]/[0.03]">Endurance</div>
        <div className="py-3 bg-white bg-[#171717]/[0.03]">Memory</div>
        <div className="py-3 bg-white bg-[#171717]/[0.03]">Focus</div>
        <div className="py-3 bg-white bg-[#171717]/[0.03]">Luck</div>
        <div className="py-3 bg-white bg-[#171717]/[0.03]">Endurance</div>

        {list.map((it, i) => {
          return (
            <div key={i} className="grid border-grid grid-cols-10 gap-[1px] text-base col-span-10">
              <div className={cn("py-3 flex justify-center items-center", renderNumberColor(i))}>
                {renderNameBasedOnIndex(i)}
              </div>

              <div className="py-3 flex justify-center items-center">
                <TooltipWrapper
                  message={
                    error.id === it.id && error.field === "minimumMemory" ? error.message : ""
                  }
                >
                  <Input
                    onBlur={onInputBluredHandler}
                    data-id={it.id}
                    data-index={i}
                    data-key={"minimumMemory"}
                    data-maximum={it.maximumMemory}
                    onChange={onChangedHandler}
                    value={formatCommaNumber(it.minimumMemory)}
                    className={cn("input-sm input-border w-[70px] justify-center text-center", {
                      "border-err": error.id === it.id && error.field === "claimCost",
                    })}
                  />
                </TooltipWrapper>
              </div>
              <div className="py-3 flex justify-center items-center">
                <TooltipWrapper
                  message={
                    error.id === it.id && error.field === "minimumFocus" ? error.message : ""
                  }
                >
                  <Input
                    onBlur={onInputBluredHandler}
                    data-id={it.id}
                    data-index={i}
                    data-key={"minimumFocus"}
                    data-maximum={it.maximumFocus}
                    onChange={onChangedHandler}
                    value={formatCommaNumber(it.minimumFocus)}
                    className={cn("input-sm input-border w-[70px] justify-center text-center", {
                      "border-err": error.id === it.id && error.field === "claimCost",
                    })}
                  />
                </TooltipWrapper>
              </div>
              <div className="py-3 flex justify-center items-center">
                <TooltipWrapper
                  message={error.id === it.id && error.field === "minimumLuck" ? error.message : ""}
                >
                  <Input
                    onBlur={onInputBluredHandler}
                    data-id={it.id}
                    data-index={i}
                    data-key={"minimumLuck"}
                    data-maximum={it.maximumLuck}
                    onChange={onChangedHandler}
                    value={formatCommaNumber(it.minimumLuck)}
                    className={cn("input-sm input-border w-[70px] justify-center text-center", {
                      "border-err": error.id === it.id && error.field === "claimCost",
                    })}
                  />
                </TooltipWrapper>
              </div>
              <div className="py-3 flex justify-center items-center">
                <TooltipWrapper
                  message={
                    error.id === it.id && error.field === "minimumEndurance" ? error.message : ""
                  }
                >
                  <Input
                    onBlur={onInputBluredHandler}
                    data-id={it.id}
                    data-index={i}
                    data-key={"minimumEndurance"}
                    data-maximum={it.maximumEndurance}
                    onChange={onChangedHandler}
                    value={formatCommaNumber(it.minimumEndurance)}
                    className={cn("input-sm input-border w-[70px] justify-center text-center", {
                      "border-err": error.id === it.id && error.field === "claimCost",
                    })}
                  />
                </TooltipWrapper>
              </div>
              <div className="py-3 flex justify-center items-center">
                <TooltipWrapper
                  message={
                    error.id === it.id && error.field === "maximumMemory" ? error.message : ""
                  }
                >
                  <Input
                    onBlur={onInputBluredHandler}
                    data-id={it.id}
                    data-index={i}
                    data-minimum={it.minimumMemory}
                    data-key={"maximumMemory"}
                    onChange={onChangedHandler}
                    value={formatCommaNumber(it.maximumMemory)}
                    className={cn("input-sm input-border w-[70px] justify-center text-center", {
                      "border-err": error.id === it.id && error.field === "claimCost",
                    })}
                  />
                </TooltipWrapper>
              </div>
              <div className="py-3 flex justify-center items-center">
                <TooltipWrapper
                  message={
                    error.id === it.id && error.field === "maximumFocus" ? error.message : ""
                  }
                >
                  <Input
                    onBlur={onInputBluredHandler}
                    data-id={it.id}
                    data-index={i}
                    data-minimum={it.minimumFocus}
                    data-key={"maximumFocus"}
                    onChange={onChangedHandler}
                    value={formatCommaNumber(it.maximumFocus)}
                    className={cn("input-sm input-border w-[70px] justify-center text-center", {
                      "border-err": error.id === it.id && error.field === "claimCost",
                    })}
                  />
                </TooltipWrapper>
              </div>
              <div className="py-3 flex justify-center items-center">
                <TooltipWrapper
                  message={error.id === it.id && error.field === "maximumLuck" ? error.message : ""}
                >
                  <Input
                    onBlur={onInputBluredHandler}
                    data-id={it.id}
                    data-index={i}
                    data-minimum={it.minimumLuck}
                    data-key={"maximumLuck"}
                    onChange={onChangedHandler}
                    value={formatCommaNumber(it.maximumLuck)}
                    className={cn("input-sm input-border w-[70px] justify-center text-center", {
                      "border-err": error.id === it.id && error.field === "claimCost",
                    })}
                  />
                </TooltipWrapper>
              </div>
              <div className="py-3 flex justify-center items-center">
                <TooltipWrapper
                  message={
                    error.id === it.id && error.field === "maximumEndurance" ? error.message : ""
                  }
                >
                  <Input
                    onBlur={onInputBluredHandler}
                    data-id={it.id}
                    data-index={i}
                    data-minimum={it.minimumEndurance}
                    data-key={"maximumEndurance"}
                    onChange={onChangedHandler}
                    value={formatCommaNumber(it.maximumEndurance)}
                    className={cn("input-sm input-border w-[70px] justify-center text-center", {
                      "border-err": error.id === it.id && error.field === "claimCost",
                    })}
                  />
                </TooltipWrapper>
              </div>
              <div className="py-3 flex justify-center items-center">
                <TooltipWrapper
                  message={
                    error.id === it.id && error.field === "itemImageUrls" ? error.message : ""
                  }
                >
                  <div
                    data-id={it.id}
                    data-index={i}
                    data-key={"itemImageUrls"}
                    onClick={onOpenedIconHandler}
                    className="w-[20px] h-[20px] justify-self-end"
                  >
                    <OpenFolderIcon />
                  </div>
                </TooltipWrapper>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CharacterAttributeTable;
