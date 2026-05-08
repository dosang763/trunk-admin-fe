import React, { useCallback, useEffect } from "react";
import { isMintingPolicyKey } from "../classes/MintingPolicy";
import {
  mintingPolicyConfigurationActions,
  mintingPolicyConfigurationAsyncActions,
} from "../features/configuration/mintingPolicyConfigurationSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { convertArrayType } from "../utils/array";
import { deFormatCommaNumber, formatCommaNumber } from "../utils/number";
import { isEmpty } from "../utils/validate";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import ConfigurationSection from "./commons/ConfigurationSection";

const REGEX = /^(\d{0,4})(\.\d{0,2})?$/;
const INTEGER_REGEX = /^\d{0,4}$/;

function MintingPolicyConfigurationSection() {
  const { list, firstUpdateList } = useAppSelector((state) => state.mintingPolicyConfiguration);
  const dispatch = useAppDispatch();

  const validateInputMitingPolicy = useCallback((value: string | number, type: string | null) => {
    if (type === "decimal") {
      return value.toString().match(REGEX);
    }
    return value.toString().match(INTEGER_REGEX);
  }, []);

  const onInputChangedHandler = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      const key = target.getAttribute("data-key") || "";
      const textType = target.getAttribute("data-type" || "");
      const minimum = target.getAttribute("data-minimum" || "");
      const value = deFormatCommaNumber(target.value);
      if (minimum && !isEmpty(value) && Number(target.value) < Number(minimum)) return;
      if (!isMintingPolicyKey(key) || !validateInputMitingPolicy(value, textType)) return;
      if (isNaN(index)) return;
      //convert arraytype
      const newList = convertArrayType(list, index, key, value);
      dispatch(mintingPolicyConfigurationActions.setMintingPolicy(newList));
    },
    [dispatch, list, validateInputMitingPolicy],
  );

  const onSelectedHandler = useCallback(
    (index: number, key: string, value: string | number) => {
      if (!isMintingPolicyKey(key)) return;
      const newList = convertArrayType(list, index, key, value);
      dispatch(mintingPolicyConfigurationActions.setMintingPolicy(newList));
    },
    [dispatch, list],
  );

  const onInputBluredHandler = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      const key = target.getAttribute("data-key") || "";
      const value = isEmpty(target.value) ? "" : parseFloat(deFormatCommaNumber(target.value));

      if (!isMintingPolicyKey(key)) return;
      if (isNaN(index)) return;
      let newList = convertArrayType(list, index, key, value);
      //Empty -> reset to original data
      if (isEmpty(value)) {
        newList = convertArrayType(list, index, key, firstUpdateList[0][key]);
      }
      //If  not empty -> format number 2.30 -> 2.3 etc..

      dispatch(mintingPolicyConfigurationActions.setMintingPolicy(newList));
    },
    [dispatch, firstUpdateList, list],
  );

  useEffect(() => {
    dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation());
  }, [dispatch]);

  const onUpdateBtnClickedHandler = useCallback(async () => {
    await dispatch(mintingPolicyConfigurationAsyncActions.updateInformation(list[0]));
    dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation());
  }, [dispatch, list]);

  return (
    <ConfigurationSection
      onUpdateBtnClickedHandler={onUpdateBtnClickedHandler}
      title="Minting Policy"
      isButtonUpdate={true}
    >
      <div className="flex flex-col items-stretch w-full ">
        <p className="text-black/50 text-sm mb-5">
          Formula:
          <span className="text-[#171717] font-bold ml-1">
            Minting Cost = Base Cost + Total Mint Count * Fee per Mint
          </span>
        </p>
        {list.map((it, i) => (
          <div key={i} className="grid grid-cols-3 gap-14 mb-12 font-semibold">
            <div className="flex justify-between items-center pb-2 border-b border-[#171717]/10">
              <p className="font-normal text-sm">Maximum Minting time per Character</p>
              <Input
                onChange={onInputChangedHandler}
                onBlur={onInputBluredHandler}
                data-key="maximumMintingTimePerCharacter"
                data-minimum={1}
                data-index={i}
                value={formatCommaNumber(it.maximumMintingTimePerCharacter)}
                className="input-sm input-border w-[95px] justify-center text-center "
              />
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-[#171717]/10">
              <p className="font-normal text-sm">Base minting cost</p>
              <div></div>
              <div className="flex gap-2">
                <Input
                  onChange={onInputChangedHandler}
                  onBlur={onInputBluredHandler}
                  data-key="baseMintingCost"
                  data-index={i}
                  data-type="decimal"
                  value={formatCommaNumber(it.baseMintingCost)}
                  className="input-sm input-border w-[95px] justify-center text-center "
                />
                <SelectBox
                  onChange={(value) => onSelectedHandler(i, "baseToken", value)}
                  defaultValue={it?.baseToken}
                  options={[
                    { label: "EP", value: "0" },
                    { label: "FLKZ", value: "1" },
                  ]}
                />
              </div>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-[#171717]/10">
              <p className="font-normal text-sm">Fee per mint</p>
              <div className="flex gap-2">
                <Input
                  onChange={onInputChangedHandler}
                  onBlur={onInputBluredHandler}
                  data-key="feePerMint"
                  data-index={i}
                  data-type="decimal"
                  value={formatCommaNumber(it.feePerMint)}
                  className="input-sm input-border w-[95px] justify-center text-center "
                />
                <SelectBox
                  onChange={(value) => onSelectedHandler(i, "feeToken", value)}
                  defaultValue={it?.feeToken}
                  options={[
                    { label: "EP", value: "0" },
                    { label: "FLKZ", value: "1" },
                  ]}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </ConfigurationSection>
  );
}

export default MintingPolicyConfigurationSection;
