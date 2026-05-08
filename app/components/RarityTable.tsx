import cn from "classnames";
import React, { useCallback, useEffect } from "react";
import { iRarityChanceKey } from "../classes/RarityChance";
import {
  rarityChanceConfigurationActions,
  rarityChanceConfigurationAsyncActions,
} from "../features/configuration/rarityChanceConfigurationSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { convertArrayType } from "../utils/array";
import { renderNameBasedOnIndex, renderNumberColor } from "../utils/text";
import { isMatchRegex } from "../utils/validate";
import InputPercentage from "./commons/InputPercentage";

const INTEGER_REGEX = /^\d{0,3}$/;

function RarityTable() {
  const { list } = useAppSelector((state) => state.rarityChanceConfiguration);
  const dispatch = useAppDispatch();

  const validateInputCharacterAttribute = useCallback((value: number | string) => {
    return isMatchRegex(value, INTEGER_REGEX);
  }, []);

  const onInputChangedHandler = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      const key = target.getAttribute("data-key") || "";
      const value = Number(target.value);
      if (!iRarityChanceKey(key) || !validateInputCharacterAttribute(value)) return;
      if (isNaN(index)) return;
      //convert arraytype
      const newList = convertArrayType(list, index, key, value);
      dispatch(rarityChanceConfigurationActions.setRarityChance(newList));
    },
    [dispatch, list, validateInputCharacterAttribute],
  );

  const onInputBluredHandler = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      const key = target.getAttribute("data-key") || "";
      const maximum = target.getAttribute("data-maximum") || "";
      const value = Number(target.value);
      if (!iRarityChanceKey(key)) return;
      if (value > Number(maximum)) {
        //convert arraytype
        const newList = convertArrayType(list, index, key, Number(maximum));
        dispatch(rarityChanceConfigurationActions.setRarityChance(newList));
      }
    },
    [dispatch, list],
  );

  useEffect(() => {
    dispatch(rarityChanceConfigurationAsyncActions.fetchRarityChance());
  }, [dispatch]);

  return (
    <div className="flex flex-col items-stretch border rounded-xl">
      <div className="grid border-grid grid-cols-rarity-col gap-[1px] text-sm font-semibold  text-[#171717]/50 text-center">
        <div className="py-3 col-span-2 row-span-2 flex justify-center items-center bg-[#171717]/[0.03]">
          Genesis Character’s Rarity
        </div>
        <div className="py-3 col-span-5  bg-[#171717]/[0.03]">Maximum Attribute</div>
        <div className="py-3 bg-white text-[#171717]/50">Common</div>
        <div className="py-3 bg-white text-[#EAE424]">Rare</div>
        <div className="py-3 bg-white text-[#81DB00]">Unique</div>
        <div className="py-3 bg-white text-[#9B83FF]">Heroic</div>
        <div className="py-3 bg-white text-[#ECAF53]">Legendary</div>

        {list?.map((it, i) => {
          return (
            <div
              key={i}
              className="grid border-grid grid-cols-rarity-col gap-[1px] text-base col-span-7 text"
            >
              <div
                className={cn(
                  "py-3 flex justify-center items-center",
                  renderNumberColor(Number(it.firstRarity)),
                )}
              >
                {renderNameBasedOnIndex(Number(it.firstRarity))}
              </div>
              <div
                className={cn(
                  "py-3 flex justify-center items-center",
                  renderNumberColor(Number(it.secondRarity)),
                )}
              >
                {renderNameBasedOnIndex(Number(it.secondRarity))}
              </div>
              <div className="py-3 flex justify-center items-center">
                <InputPercentage
                  onChange={onInputChangedHandler}
                  onBlur={onInputBluredHandler}
                  data-maximum={100 - it.rareRate - it.epicRate - it.heroicRate}
                  data-key="commonRate"
                  data-index={i}
                  value={it.commonRate}
                  className="input-sm input-border w-[70px]  justify-center text-center text-[#171717]/90"
                />
              </div>
              <div className="py-3 flex justify-center items-center">
                <InputPercentage
                  onChange={onInputChangedHandler}
                  onBlur={onInputBluredHandler}
                  data-maximum={100 - it.commonRate - it.epicRate - it.heroicRate}
                  data-key="rareRate"
                  data-index={i}
                  value={it.rareRate}
                  className="input-sm input-border w-[70px]  justify-center text-center text-[#171717]/90"
                />
              </div>
              <div className="py-3 flex justify-center items-center">
                <InputPercentage
                  onChange={onInputChangedHandler}
                  onBlur={onInputBluredHandler}
                  data-maximum={100 - it.commonRate - it.rareRate - it.heroicRate}
                  data-key="epicRate"
                  data-index={i}
                  value={it.epicRate}
                  className="input-sm input-border w-[70px]  justify-center text-center text-[#171717]/90"
                />
              </div>
              <div className="py-3 flex justify-center items-center">
                <InputPercentage
                  onChange={onInputChangedHandler}
                  onBlur={onInputBluredHandler}
                  data-maximum={100 - it.commonRate - it.rareRate - it.epicRate}
                  data-key="heroicRate"
                  data-index={i}
                  value={it.heroicRate}
                  className="input-sm input-border w-[70px] justify-center text-center text-[#171717]/90"
                />
              </div>
              <div className="py-3 flex justify-center items-center">
                <InputPercentage
                  data-key="legendaryRate"
                  data-index={i}
                  value={it.legendaryRate}
                  disabled
                  className="input-sm input-border w-[70px]  justify-center text-center text-[#171717]/90 typed-disable2 cursor-not-allowed"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default RarityTable;
