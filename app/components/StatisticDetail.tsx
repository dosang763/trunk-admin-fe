import cn from "classnames";
import React, { useCallback, useState, useEffect } from "react";
import decorVector from "../../public/svg/decor-vector.svg";
import { IStatisticItem } from "../features/user/userSlice";
import Tooltip from "./bases/Tooltip";
import { formatIntBalance, shortenString } from "../utils/format";

type Props = {
  RTData?: IStatisticItem;
  GTData?: IStatisticItem;
  type?: "Earning" | "Spending";
};

type Currency = "FLKZ" | "EP";

function Statistic({ type = "Earning", RTData, GTData }: Props) {
  const [curType, setcurType] = useState<Currency>("EP");
  const [data, setData] = useState<IStatisticItem | undefined>(RTData);

  const handleOnClickChangeCurType = useCallback((type: Currency) => {
    setcurType(type);
  }, []);

  useEffect(() => {
    setData(curType === "FLKZ" ? GTData : RTData);
  }, [curType, GTData, RTData]);

  return (
    <div
      className={cn(
        "rounded-lg px-6 py-4 text-white relative overflow-hidden flex-1",
        { "bg-[#664444]": type === "Spending" },
        { "bg-[#714B4B]": type === "Earning" },
      )}
    >
      <div
        className="bg-right-bottom bg-no-repeat absolute bottom-0 right-0 w-[217px] h-[156px]"
        style={{ backgroundImage: `url(${decorVector.src})` }}
      ></div>
      <div className="flex justify-between pb-2 border-b border-white/[15%]">
        <h4 className="font-bold">
          {type === "Earning" ? "Earning Statistics" : "Spending Statistics"}
        </h4>
        <div className="flex p-[2px] bg-black/30 rounded-md font-bold text-xs">
          <p
            onClick={() => {
              handleOnClickChangeCurType("EP");
            }}
            className={cn("px-4 py-1 rounded text-white/70 cursor-pointer", {
              "bg-white !text-black": curType === "EP",
            })}
          >
            EP
          </p>
          <p
            onClick={() => {
              handleOnClickChangeCurType("FLKZ");
            }}
            className={cn("px-4 py-1 rounded text-white/70 cursor-pointer", {
              "bg-white !text-black": curType === "FLKZ",
            })}
          >
            FLKZ
          </p>
        </div>
      </div>
      <div className="py-5 flex flex-wrap justify-start">
        <div className="flex flex-col w-1/2 mb-[18px] last:mb-0">
          <p className="text-sm text-white/50 mb-1">
            {`Total ${curType} ${type === "Earning" ? "earned" : "spending"}`}
          </p>
          <div className="font-bold flex">
            <Tooltip
              message={`${formatIntBalance(data?.total as string)} ${curType}`}
              position="left"
              className="whitespace-nowrap"
            >
              {shortenString(formatIntBalance(data?.total as string), 25, false)}
              <span className="ml-1">{curType}</span>
            </Tooltip>
          </div>
        </div>
        <div className="flex flex-col w-1/2 mb-[18px] last:mb-0">
          <p className="text-sm text-white/50 mb-1">
            {`Average ${curType} ${type === "Earning" ? "earned" : "spending"} per user`}
          </p>
          <div className="font-bold flex">
            <Tooltip
              message={`${formatIntBalance(data?.average as string)} ${curType}`}
              className="whitespace-nowrap"
            >
              {shortenString(formatIntBalance(data?.average as string), 25, false)}
              <span className="ml-1">{curType}</span>
            </Tooltip>
          </div>
        </div>
        <div className="flex flex-col w-1/2 mb-[18px] last:mb-0">
          <p className="text-sm text-white/50 mb-1">
            {`25th percentile ${curType} ${type === "Earning" ? "earned" : "spending"}`}
          </p>
          <div className="font-bold flex">
            <Tooltip
              message={`${formatIntBalance(data?.percentile25 as string)} ${curType}`}
              className="whitespace-nowrap"
            >
              {shortenString(formatIntBalance(data?.percentile25 as string), 25, false)}
              <span className="ml-1">{curType}</span>
            </Tooltip>
          </div>
        </div>
        <div className="flex flex-col w-1/2 mb-[18px] last:mb-0">
          <p className="text-sm text-white/50 mb-1">
            {`75th percentile ${curType} ${type === "Earning" ? "earned" : "spending"}`}
          </p>
          <div className="font-bold flex">
            <Tooltip
              message={`${formatIntBalance(data?.percentile75 as string)} ${curType}`}
              className="whitespace-nowrap"
            >
              {shortenString(formatIntBalance(data?.percentile75 as string), 25, false)}
              <span className="ml-1">{curType}</span>
            </Tooltip>
          </div>
        </div>
        <div className="flex flex-col w-1/2 mb-[18px] last:mb-0">
          <p className="text-sm text-white/50 mb-1">Standard deviation</p>
          <div className="font-bold flex">
            <Tooltip
              message={`${formatIntBalance(data?.standardDeviation as string)}`}
              className="whitespace-nowrap"
            >
              {shortenString(formatIntBalance(data?.standardDeviation as string), 25, false)}
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Statistic;
