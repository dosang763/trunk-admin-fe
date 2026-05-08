import { useCallback, useEffect } from "react";
import {
  TOtherStatConfiguration,
  otherStatActions,
  otherStatAsyncActions,
} from "../features/configuration/otherStatSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { deFormatCommaNumber, formatCommaNumber } from "../utils/number";
// import { Input } from "./bases/Input";
// import SelectBox from "./bases/SelectBox";
// import Tooltip from "./bases/Tooltip";
// import ConfigurationSection from "./commons/ConfigurationSection";
// import ReminderIcon from "./icons/RemiderIcon";

const listTokenRefillHp = [
  { label: "EP", value: "0" },
  { label: "FLKZ", value: "1" },
];

const remindDecayRate =
  "Decay rate reduction after each episode = 100 - (X - 1/ Total number of owned Characters) % \n To prevent Decay rate < 0 OR > 100, admins can not fill: \n - A number greater than or equal to 101 OR less than or equal to 1 in X1. \n - A number greater than or equal to (100 + 1/Y) OR less than or equal to 0.5 in X2. \n - A number greater than or equal to 100 OR less than or equal to 1/(1+Y) in X3.";

const OtherStatConfiguration = () => {
  const dispatch = useAppDispatch();
  const { otherStat, originOtherStat } = useAppSelector((state) => state.otherStat);

  const getValidateValue = useCallback((key: keyof TOtherStatConfiguration, value: string) => {
    switch (key) {
      case "defaultReadTime":
      case "reduceTimePerFocus":
      case "fromNumberNft":
        if (Number(value) < 1 || isNaN(Number(value))) {
          return "";
        } else if (!value.match(/^\d{0,4}$/)) {
          return formatCommaNumber(value.slice(0, 4));
        } else return formatCommaNumber(value);
      case "refillStaminCost":
      case "refillHpCost":
      case "enduranceEffect":
      case "rateDecayHp1":
      case "rateDecayHp2":
      case "rateDecayHp3":
        if (!value || isNaN(Number(value))) {
          return formatCommaNumber(value.slice(0, -1));
        } else if (!value.match(/^(\d{0,4})(\.\d{0,2})?$/)) {
          return Number(value) % 1 != 0
            ? formatCommaNumber(Math.trunc(Number(value) * 100) / 100)
            : formatCommaNumber(value.slice(0, 4));
        } else return formatCommaNumber(value);
      case "defaultLuckRate":
      case "pointOfLuck":
        if (!value || isNaN(Number(value)) || Number(value) > 100) {
          return formatCommaNumber(value.slice(0, -1));
        } else if (!value.match(/^(\d{0,4})(\.\d{0,2})?$/)) {
          return Number(value) % 1 != 0
            ? formatCommaNumber(Math.trunc(Number(value) * 100) / 100)
            : formatCommaNumber(value.slice(0, 4));
        } else return formatCommaNumber(value);
      case "tokenRefillHp":
        return value;
      default:
        return formatCommaNumber(value);
    }
  }, []);

  const handleChangeStat = useCallback(
    (value: number | string, keyToChange: keyof TOtherStatConfiguration) => {
      dispatch(
        otherStatActions.setOtherStat({
          ...otherStat,
          [keyToChange]: getValidateValue(keyToChange, deFormatCommaNumber(value)),
        })
      );
    },
    [dispatch, otherStat, getValidateValue]
  );

  // const handleBlurStat = useCallback(
  //   (value: string, keyToChange: keyof TOtherStatConfiguration) => {
  //     const convertFloatValue = parseFloat(deFormatCommaNumber(value));
  //     dispatch(
  //       otherStatActions.setOtherStat({
  //         ...otherStat,
  //         [keyToChange]:
  //           (keyToChange === "fromNumberNft" && parseInt(deFormatCommaNumber(value)) < 2) ||
  //           (keyToChange === "rateDecayHp1" &&
  //             (convertFloatValue >= 101 || convertFloatValue <= 1)) ||
  //           (keyToChange === "rateDecayHp2" &&
  //             otherStat.fromNumberNft &&
  //             (convertFloatValue >=
  //               100 + 1 / parseInt(deFormatCommaNumber(otherStat.fromNumberNft)) ||
  //               convertFloatValue <= 0.5)) ||
  //           (keyToChange === "rateDecayHp3" &&
  //             otherStat.fromNumberNft &&
  //             (convertFloatValue >= 100 ||
  //               convertFloatValue <=
  //                 1 / (parseInt(deFormatCommaNumber(otherStat.fromNumberNft)) + 1))) ||
  //           (keyToChange === "defaultLuckRate" &&
  //             otherStat.defaultLuckRate &&
  //             convertFloatValue > 100) ||
  //           (keyToChange === "pointOfLuck" && otherStat.pointOfLuck && convertFloatValue > 100)
  //             ? originOtherStat[keyToChange] || ""
  //             : value || originOtherStat[keyToChange],
  //       }),
  //     );
  //   },
  //   [dispatch, otherStat, originOtherStat],
  // );

  // const handleOnUpdateBtnClicked = useCallback(() => {
  //   dispatch(
  //     otherStatAsyncActions.updateOtherStat({
  //       defaultReadTime: parseInt(deFormatCommaNumber(otherStat.defaultReadTime)),
  //       reduceTimePerFocus: parseFloat(deFormatCommaNumber(otherStat.reduceTimePerFocus)),
  //       // reduceTimePerFocus: parseInt(deFormatCommaNumber(otherStat.reduceTimePerFocus)),
  //       refillStaminCost: parseFloat(deFormatCommaNumber(otherStat.refillStaminCost)),
  //       increasePerTime: parseInt(deFormatCommaNumber(otherStat.increasePerTime)),
  //       intervalMinutes: parseInt(deFormatCommaNumber(otherStat.intervalMinutes)),
  //       refillHpCost: parseFloat(deFormatCommaNumber(otherStat.refillHpCost)),
  //       tokenRefillHp: otherStat.tokenRefillHp,
  //       fromNumberNft: parseInt(deFormatCommaNumber(otherStat.fromNumberNft)),
  //       rateDecayHp1: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp1)),
  //       rateDecayHp2: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp2)),
  //       rateDecayHp3: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp3)),
  //       enduranceEffect: parseFloat(deFormatCommaNumber(otherStat.enduranceEffect)),
  //       defaultLuckRate: parseFloat(deFormatCommaNumber(otherStat.defaultLuckRate)),
  //       pointOfLuck: parseFloat(deFormatCommaNumber(otherStat.pointOfLuck)),
  //     }),
  //   );
  // }, [dispatch, otherStat]);

  useEffect(() => {
    dispatch(otherStatAsyncActions.fetchOtherStat());
  }, [dispatch]);

  return null;
  // return (
  //   <ConfigurationSection
  //     title="Other stat"
  //     onUpdateBtnClickedHandler={handleOnUpdateBtnClicked}
  //     isButtonUpdate={true}
  //   >
  //     <div className="rounded-lg border border-[#171717]/10 overflow-hidden">
  //       <div className="grid grid-cols-[1fr_4fr]">
  //         <div className="flex items-center justify-start p-4 border border-[#171717]/10 rounded-tl-lg">
  //           <p className="text-[14px] leading-[20px] text-[#171717]/90 font-bold">Focus</p>
  //         </div>
  //         <div className="grid grid-cols-[auto_auto_1fr] gap-4 px-6 py-4 border border-[#171717]/10 rounded-tr-lg">
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
  //             Default time for an episode being counted in Enjoy and Earn reward is
  //           </label>
  //           <Input
  //             className="input-border input-sm w-24 text-center"
  //             value={formatCommaNumber(deFormatCommaNumber(otherStat.defaultReadTime))}
  //             onChange={(e) => handleChangeStat(e.target.value, "defaultReadTime")}
  //             onBlur={(e) => handleBlurStat(e.target.value, "defaultReadTime")}
  //             onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
  //           />
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
  //             seconds
  //           </label>
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
  //             Each point of Focus reduce the time for reading an episode by
  //           </label>
  //           <Input
  //             className="input-border input-sm w-24 text-center"
  //             value={formatCommaNumber(deFormatCommaNumber(otherStat.reduceTimePerFocus))}
  //             onChange={(e) => handleChangeStat(e.target.value, "reduceTimePerFocus")}
  //             onBlur={(e) => handleBlurStat(e.target.value, "reduceTimePerFocus")}
  //             onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
  //             // onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
  //           />
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
  //             seconds
  //           </label>
  //         </div>
  //       </div>
  //       <div className="grid grid-cols-[1fr_4fr]">
  //         <div className="flex items-center justify-start p-4 border border-[#171717]/10">
  //           <p className="text-[14px] leading-[20px] text-[#171717]/90 font-bold">
  //             Refill Stamina cost
  //           </p>
  //         </div>
  //         <div className="grid grid-cols-[auto_1fr] gap-4 px-6 py-4 border border-[#171717]/10">
  //           <Input
  //             className="input-border input-sm w-24 text-center"
  //             value={formatCommaNumber(deFormatCommaNumber(otherStat.refillStaminCost))}
  //             onChange={(e) => handleChangeStat(e.target.value, "refillStaminCost")}
  //             onBlur={(e) => handleBlurStat(e.target.value, "refillStaminCost")}
  //             onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
  //           />
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
  //             EP for each 1% Stamina missing
  //           </label>
  //         </div>
  //       </div>
  //       <div className="grid grid-cols-[1fr_4fr]">
  //         <div className="flex items-center justify-start p-4 border border-[#171717]/10">
  //           <p className="text-[14px] leading-[20px] text-[#171717]/90 font-bold">
  //             Stamina refill interval:
  //           </p>
  //         </div>
  //         <div className="grid grid-cols-[auto_auto_auto_1fr] gap-4 px-6 py-4 border border-[#171717]/10">
  //           <Input
  //             className="input-border input-sm w-24 text-center"
  //             value={formatCommaNumber(deFormatCommaNumber(otherStat.increasePerTime))}
  //             onChange={(e) => handleChangeStat(e.target.value, "increasePerTime")}
  //             onBlur={(e) => handleBlurStat(e.target.value, "increasePerTime")}
  //             onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
  //           />
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
  //             % missing stamina will be refilled every
  //           </label>
  //           <Input
  //             className="input-border input-sm w-24 text-center"
  //             value={formatCommaNumber(deFormatCommaNumber(otherStat.intervalMinutes))}
  //             onChange={(e) => handleChangeStat(e.target.value, "intervalMinutes")}
  //             onBlur={(e) => handleBlurStat(e.target.value, "intervalMinutes")}
  //             onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
  //           />
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
  //             minutes
  //           </label>
  //         </div>
  //       </div>
  //       <div className="grid grid-cols-[1fr_4fr]">
  //         <div className="flex items-center justify-start p-4 border border-[#171717]/10">
  //           <p className="text-[14px] leading-[20px] text-[#171717]/90 font-bold">Refill HP cost</p>
  //         </div>
  //         <div className="grid grid-cols-[auto_auto_auto_1fr] gap-4 px-6 py-4 border border-[#171717]/10">
  //           <Input
  //             className="input-border input-sm w-24 text-center"
  //             value={
  //               otherStat.refillHpCost &&
  //               formatCommaNumber(deFormatCommaNumber(otherStat.refillHpCost))
  //             }
  //             onChange={(e) => handleChangeStat(e.target.value, "refillHpCost")}
  //             onBlur={(e) => handleBlurStat(e.target.value, "refillHpCost")}
  //             onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
  //           />
  //           <SelectBox
  //             defaultValue={otherStat.tokenRefillHp}
  //             onChange={(value) => handleChangeStat(value, "tokenRefillHp")}
  //             options={listTokenRefillHp}
  //           />
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
  //             for each 1% HP missing
  //           </label>
  //         </div>
  //       </div>
  //       <div className="grid grid-cols-[1fr_4fr]">
  //         <div className="flex flex-row items-center justify-start p-4 border border-[#171717]/10 gap-3">
  //           <p className="text-[14px] leading-[20px] text-[#171717]/90 font-bold">
  //             Decay Rate (HP)
  //           </p>
  //           <Tooltip
  //             className="text-[12px] w-[522px] text-start"
  //             message={remindDecayRate as string}
  //             position="left"
  //           >
  //             <ReminderIcon className="w-[24px] h-[24px] fill-none" />
  //           </Tooltip>
  //         </div>
  //         <div className="border border-[#171717]/10 overflow-hidden">
  //           <div className="grid grid-cols-[1.5fr_4fr]">
  //             <div className="flex items-center justify-start p-4">
  //               <p className="text-[14px] leading-[20px] text-[#171717]/90">
  //                 If user own 1 Character:
  //               </p>
  //             </div>
  //             <div className="grid grid-cols-[auto_auto_auto_1fr] gap-4 px-6 py-4 border-l-2 items-center">
  //               <label className="text-[14px] leading-[20px] text-[#171717]/90">100 - {"("}</label>
  //               <span>
  //                 <Input
  //                   className="input-border input-sm w-24 text-center"
  //                   value={
  //                     otherStat.rateDecayHp1 &&
  //                     formatCommaNumber(deFormatCommaNumber(otherStat.rateDecayHp1))
  //                   }
  //                   onChange={(e) => handleChangeStat(e.target.value, "rateDecayHp1")}
  //                   onBlur={(e) => handleBlurStat(e.target.value, "rateDecayHp1")}
  //                   onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
  //                 />{" "}
  //                 -
  //               </span>
  //               <div className="flex flex-col items-center">
  //                 <p className="text-[14px] leading-[20px] text-[#171717] p-1">1</p>
  //                 <p className="text-[14px] leading-[20px] text-[#171717] border-t-[#171717]/100 border-t p-1">
  //                   Total number of owned Characters
  //                 </p>
  //               </div>
  //               <label>{")"} % HP will be missed after each episode</label>
  //             </div>
  //           </div>
  //           <div className="grid grid-cols-[1.5fr_4fr] border-t-2">
  //             <div className="flex items-center justify-start p-4">
  //               <p className="text-[14px] leading-[20px] text-[#171717]/90">
  //                 If user own from 2 to{" "}
  //                 <span>
  //                   <Input
  //                     className="input-border input-sm w-24 text-center"
  //                     value={
  //                       otherStat.fromNumberNft &&
  //                       formatCommaNumber(deFormatCommaNumber(otherStat.fromNumberNft))
  //                     }
  //                     onChange={(e) => handleChangeStat(e.target.value, "fromNumberNft")}
  //                     onBlur={(e) => handleBlurStat(e.target.value, "fromNumberNft")}
  //                     onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
  //                   />
  //                 </span>{" "}
  //                 Characters:
  //               </p>
  //             </div>
  //             <div className="grid grid-cols-[auto_auto_auto_1fr] gap-4 px-6 py-4 border-l-2 items-center">
  //               <label className="text-[14px] leading-[20px] text-[#171717]/90">100 - {"("}</label>
  //               <span>
  //                 <Input
  //                   className="input-border input-sm w-24 text-center"
  //                   value={
  //                     otherStat.rateDecayHp2 &&
  //                     formatCommaNumber(deFormatCommaNumber(otherStat.rateDecayHp2))
  //                   }
  //                   onChange={(e) => handleChangeStat(e.target.value, "rateDecayHp2")}
  //                   onBlur={(e) => handleBlurStat(e.target.value, "rateDecayHp2")}
  //                   onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
  //                 />{" "}
  //                 -
  //               </span>
  //               <div className="flex flex-col items-center">
  //                 <p className="text-[14px] leading-[20px] text-[#171717] p-1">1</p>
  //                 <p className="text-[14px] leading-[20px] text-[#171717] border-t-[#171717]/100 border-t p-1">
  //                   Total number of owned Characters
  //                 </p>
  //               </div>
  //               <label>{")"} % HP will be missed after each episode</label>
  //             </div>
  //           </div>
  //           <div className="grid grid-cols-[1.5fr_4fr] border-t-2">
  //             <div className="flex items-center justify-start p-4">
  //               <p className="text-[14px] leading-[20px] text-[#171717]/90">
  //                 If user own from{" "}
  //                 {otherStat.fromNumberNft
  //                   ? parseInt(deFormatCommaNumber(otherStat.fromNumberNft)) + 1
  //                   : "NaN"}{" "}
  //                 Characters and above:
  //               </p>
  //             </div>
  //             <div className="grid grid-cols-[auto_auto_auto_1fr] gap-4 px-6 py-4 border-l-2 items-center">
  //               <label className="text-[14px] leading-[20px] text-[#171717]/90">100 - {"("}</label>
  //               <span>
  //                 <Input
  //                   className="input-border input-sm w-24 text-center"
  //                   value={
  //                     otherStat.rateDecayHp3 &&
  //                     formatCommaNumber(deFormatCommaNumber(otherStat.rateDecayHp3))
  //                   }
  //                   onChange={(e) => handleChangeStat(e.target.value, "rateDecayHp3")}
  //                   onBlur={(e) => handleBlurStat(e.target.value, "rateDecayHp3")}
  //                   onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
  //                 />{" "}
  //                 -
  //               </span>
  //               <div className="flex flex-col items-center">
  //                 <p className="text-[14px] leading-[20px] text-[#171717] p-1">1</p>
  //                 <p className="text-[14px] leading-[20px] text-[#171717] border-t-[#171717]/100 border-t p-1">
  //                   Total number of owned Characters
  //                 </p>
  //               </div>
  //               <label>{")"} % HP will be missed after each episode</label>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //       <div className="grid grid-cols-[1fr_4fr]">
  //         <div className="flex items-center justify-start p-4 border border-[#171717]/10">
  //           <p className="text-[14px] leading-[20px] text-[#171717]/90 font-bold">
  //             Endurance effect
  //           </p>
  //         </div>
  //         <div className="grid grid-cols-[auto_auto_auto_1fr] gap-4 px-6 py-4 border border-[#171717]/10 items-center">
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
  //             After each Enjoy and Earn episode, Stamina of a Character drop by
  //           </label>
  //           <div className="flex flex-row items-center">
  //             <div className="flex flex-col items-center">
  //               <p className="text-[14px] leading-[20px] text-[#171717] p-1">a</p>
  //               <p className="text-[14px] leading-[20px] text-[#171717] border-t-[#171717]/100 border-t p-1">
  //                 Endurance Stat
  //               </p>
  //             </div>
  //             <p className="text-[14px] leading-[20px] text-[#171717]"> %</p>
  //           </div>
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
  //             in which a =
  //           </label>
  //           <Input
  //             className="input-border input-sm w-24 text-center"
  //             value={formatCommaNumber(deFormatCommaNumber(otherStat.enduranceEffect))}
  //             onChange={(e) => handleChangeStat(e.target.value, "enduranceEffect")}
  //             onBlur={(e) => handleBlurStat(e.target.value, "enduranceEffect")}
  //             onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
  //           />
  //         </div>
  //       </div>
  //       <div className="grid grid-cols-[1fr_4fr]">
  //         <div className="flex items-center justify-start p-4 border border-[#171717]/10 rounded-bl-lg">
  //           <p className="text-[14px] leading-[20px] text-[#171717]/90 font-bold">Luck effect</p>
  //         </div>
  //         <div className="grid grid-cols-[auto_auto_1fr] gap-4 px-6 py-4 border border-[#171717]/10 rounded-br-lg">
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
  //             Default chance for a gift box being dropped after each episode is
  //           </label>
  //           <Input
  //             className="input-border input-sm w-24 text-center"
  //             value={formatCommaNumber(deFormatCommaNumber(otherStat.defaultLuckRate))}
  //             onChange={(e) => handleChangeStat(e.target.value, "defaultLuckRate")}
  //             onBlur={(e) => handleBlurStat(e.target.value, "defaultLuckRate")}
  //             onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
  //           />
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">%</label>
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
  //             Each point of Luck increases the chance of getting a box by
  //           </label>
  //           <Input
  //             className="input-border input-sm w-24 text-center"
  //             value={formatCommaNumber(deFormatCommaNumber(otherStat.pointOfLuck))}
  //             onChange={(e) => handleChangeStat(e.target.value, "pointOfLuck")}
  //             onBlur={(e) => handleBlurStat(e.target.value, "pointOfLuck")}
  //             onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
  //           />
  //           <label className="text-[14px] leading-[20px] text-[#171717]/90 self-center">%</label>
  //         </div>
  //       </div>
  //     </div>
  //   </ConfigurationSection>
  // );
};

export default OtherStatConfiguration;
