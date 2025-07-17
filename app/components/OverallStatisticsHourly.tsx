import classNames from "classnames";
import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import { adminOverallStatisticsActions } from "../features/overallStatistics/overallStatisticSlice";
import { TOverallStatistics } from "../features/overallStatistics/overallStatisticsAPI";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import { Button } from "./bases/Button";
import CustomTable from "./commons/CustomTable";
import DatePicker from "./commons/DatePicker";

const OverallStatisticsHourly = () => {
  const dispatch = useAppDispatch();
  const { filtersHourly, hourlyList } = useAppSelector((state) => state.adminOverallStatistics);

  const [listBody, setListBody] = useState<any[]>([]);
  const [indexHovered, setIndexHovered] = useState<number>(-1);
  const [heightThSecondLine, setHeightTh] = useState(0);

  const handleSearch = useCallback(() => {
    dispatch(adminOverallStatisticsActions.handleChangeStateSearch(true));
  }, [dispatch]);

  const handleChangeDate = useCallback(
    (value: string, key: string, isArrow?: boolean) => {
      dispatch(
        adminOverallStatisticsActions.handleChangeFilterHourly({
          [key]: value,
        })
      );
      if (isArrow) {
        handleSearch();
      }
    },
    [dispatch, handleSearch]
  );

  const listHeader = useMemo(() => {
    return [
      {
        listTd: [
          {
            value: "Time",
            rowSpan: 2,
            width: "120px",
            customClass: "left-0 !z-[3]",
          },
          {
            value: "Views",
            rowSpan: 2,
          },
          {
            value: "Log-in",
            rowSpan: 2,
          },
          {
            value: "Wallet Creation",
            rowSpan: 2,
          },
          {
            value: "Sign-Ups",
            columnSpan: 2,
            customClass: "sign-ups-col",
          },
          {
            value: "Delete Account",
            rowSpan: 2,
          },
          {
            value: "Spending (FLKZ)",
            columnSpan: 2,
          },
          {
            value: "Spending (EP)",
            columnSpan: 2,
          },
          {
            value: "Earning (FLKZ)",
            columnSpan: 2,
          },
          {
            value: "Earning (EP)",
            columnSpan: 2,
          },
          {
            value: "Marketplace",
            columnSpan: 4,
          },
          {
            value: "S -> Wallet (FLKZ)",
            columnSpan: 2,
          },
          {
            value: "S -> Wallet (NFT)",
          },
          {
            value: "Wallet -> S (FLKZ)",
            columnSpan: 2,
          },
          {
            value: "Wallet -> S (NFT)",
          },
          {
            value: "Swap",
            columnSpan: 2,
          },
          {
            value: "Burn",
            columnSpan: 2,
          },
          {
            value: "Fee (FLKZ)",
            columnSpan: 2,
            rowSpan: 2,
          },
        ],
      },
      {
        listTd: [
          {
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Sign-up Rate",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Coins",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Coins",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Coins",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Coins",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Listing",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Cancel",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Sold",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Volume",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Coins",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Coins",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "FLKZ",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "EP",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "FLKZ",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "EP",
            customStyle: {
              top: heightThSecondLine,
            },
          },
        ],
      },
    ];
  }, [heightThSecondLine]);

  const calculateTotal = useCallback(() => {
    const total = {
      views: "0",
      DAU: "0",
      login: "0",
      walletCreation: "0",
      signUpCount: "0",
      deleteAccountCount: "0",
      spendingSGTCount: "0",
      spendingSGTCoin: "0",
      spendingSRTCount: "0",
      spendingSRTCoin: "0",
      earningSGTCount: "0",
      earningSGTCoin: "0",
      earningSRTCount: "0",
      earningSRTCoin: "0",
      sWalletSGTCount: "0",
      sWalletSGTCoin: "0",
      sWalletNftCount: "0",
      sWalletNftCoin: "0",
      walletSSGTCount: "0",
      walletSSGTCoin: "0",
      walletSNftCount: "0",
      walletSNftCoin: "0",
      swapSGT: "0",
      swapSRT: "0",
      burnSGT: "0",
      burnSRT: "0",
      feeSGT: "0",
      feeSRT: "0",
      listing: "0",
      cancel: "0",
      sold: "0",
      volume: "0",
      Date: "Total",
    } as TOverallStatistics;
    // hourlyList.forEach((ele, index) => {
    //   for (const props in ele) {
    //     if (props !== "Date" && props) {
    //       total[props] = (+ele[props] + (index > 0 ? +total[props] : 0)).toString();
    //     }
    //   }
    // });
    return total;
  }, [hourlyList]);

  const renderTd = useCallback(
    (ele: TOverallStatistics, text: string, index: number, addFloatNumber = false) => {
      return (
        <td
          key={index}
          className={classNames(
            "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
            ele.Date === "Total" && "sticky bottom-0 bg-[#fff] border-t-[1px]",
            index === 0 && "sticky left-0 bg-[#fff] z-[1]"
          )}
          style={{
            backgroundColor: index === indexHovered ? "#f5f5f5" : "",
          }}
          onMouseEnter={() => setIndexHovered(index)}
          onMouseLeave={() => setIndexHovered(-1)}
        >
          {`${
            addFloatNumber
              ? shortenString((+text).toFixed(2).toString(), 10, true)
              : shortenString(formatIntBalance(text as string), 10, true)
          }`}
        </td>
      );
    },
    [indexHovered]
  );

  const handleRenderBodyTable = useCallback(() => {
    // if (hourlyList.length === 0) {
    //     const listBody = [
    //         {
    //             listTd: [
    //                 {
    //                     value: "No data found",
    //                     render: (text: string, index: number) => {
    //                         return (
    //                             <td
    //                                 colSpan={
    //                                     listHeader[0].listTd.length +
    //                                     listHeader[1].listTd.length -
    //                                     2
    //                                 }
    //                                 key={index}
    //                                 className="font-primary min-w-[100px] px-3 py-5 border border-solid border-[#1717171a] text-center"
    //                             >
    //                                 {(text as string) + " "}
    //                             </td>
    //                         );
    //                     },
    //                 },
    //             ],
    //         },
    //     ];
    //     setListBody(listBody as TTrTable[]);
    //     return;
    // }
    const total = calculateTotal();

    const listBody = [...Array(24).fill(0), total].map((ele, index) => {
      const indexReverse: number = 23 - index;
      const newEle: any =
        ele.Date === "Total"
          ? ele
          : hourlyList.find((e) => +moment(e.createdAt).format("HH") === indexReverse);
      return {
        listTd: [
          {
            value:
              ele.Date === "Total"
                ? "Total"
                : `${indexReverse < 10 ? "0" : ""}${indexReverse}~${
                    indexReverse + 1 < 10 ? "0" : ""
                  }${indexReverse + 1}`,
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  className={classNames(
                    "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-center border-t-0 border-l-0",
                    ele.Date === "Total" && "sticky bottom-0 bg-[#fff] border-t-[1px]",
                    index === 0 && "sticky left-0 bg-[#fff] z-[1]"
                  )}
                >
                  {(text as string) + " "}
                </td>
              );
            },
          },
          {
            value: newEle && newEle.views ? newEle.views : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.login ? newEle.login : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.walletCreation ? newEle.walletCreation : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.signUpCount ? newEle.signUpCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle
              ? +newEle.signUpCount !== 0 && +newEle.views !== 0
                ? ((+newEle.signUpCount / +newEle.views) * 100).toFixed(2)
                : 0
              : 0,
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  className={classNames(
                    "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
                    ele.Date === "Total" && "sticky bottom-0 bg-[#fff] border-t-[1px]",
                    index === 0 && "sticky left-0 bg-[#fff] z-[1]"
                  )}
                  style={{
                    backgroundColor: index === indexHovered ? "#f5f5f5" : "",
                  }}
                  onMouseEnter={() => setIndexHovered(index)}
                  onMouseLeave={() => setIndexHovered(-1)}
                >
                  {text ? shortenString(formatIntBalance(text as string), 10, true) : "0.00"} %
                </td>
              );
            },
          },
          {
            value: newEle && newEle.deleteAccountCount ? newEle.deleteAccountCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.spendingSGTCount ? newEle.spendingSGTCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.spendingSGTCoin ? newEle.spendingSGTCoin : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.spendingSRTCount ? newEle.spendingSRTCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.spendingSRTCoin ? newEle.spendingSRTCoin : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.earningSGTCount ? newEle.earningSGTCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.earningSGTCoin ? newEle.earningSGTCoin : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.earningSRTCount ? newEle.earningSRTCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.earningSRTCoin ? newEle.earningSRTCoin : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.listing ? newEle.listing : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.cancel ? newEle.cancel : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.sold ? newEle.sold : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.volume ? newEle.volume : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.sWalletSGTCount ? newEle.sWalletSGTCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.sWalletSGTCoin ? newEle.sWalletSGTCoin : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.sWalletNftCount ? newEle.sWalletNftCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.walletSSGTCount ? newEle.walletSSGTCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.walletSSGTCoin ? newEle.walletSSGTCoin : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.walletSNftCount ? newEle.walletSNftCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.swapSGT ? newEle.swapSGT : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.swapSRT ? newEle.swapSRT : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.burnSGT ? newEle.burnSGT : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.burnSRT ? newEle.burnSRT : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.feeSGT ? newEle.feeSGT : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
        ],
      };
    });
    setListBody(listBody as any[]);
  }, [hourlyList, calculateTotal, listHeader, indexHovered, renderTd]);

  useEffect(() => {
    handleRenderBodyTable();
  }, [hourlyList, indexHovered]);

  useEffect(() => {
    const heightTh = document.querySelector(".sign-ups-col")?.clientHeight;
    if (heightTh) {
      setHeightTh(heightTh + 1);
    }
  }, [hourlyList]);

  return (
    <>
      <div className="flex items-center">
        <div>Select Day</div>
        <DatePicker
          hasFromTo={false}
          hasArrow={true}
          // handleChangeDate={handleChangeDate}
          // handleBlurDate={handleChangeDate}
          from={filtersHourly.from}
          to={filtersHourly.to}
          customClass={"justify-start"}
          arrowForDate={true}
          // noValidateToCurrent={true}
        />
        <Button onClick={handleSearch} className="btn-primary font-input px-3 py-[10px] rounded-lg">
          Search
        </Button>
      </div>
      <div className="mt-3 h-[24px]">
        {/* {errorMsg && <div className="text-[#D72E33] text-[14px]">{errorMsg}</div>} */}
      </div>

      <div className="mt-5">
        {/* <CustomTable
          listHeader={listHeader}
          listBody={listBody}
          isStickyHeader={true}
          customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
          customClassTable="!border-separate !border-spacing-0 !border-0"
          hoverLineTable={true}
        /> */}
      </div>
    </>
  );
};

export default OverallStatisticsHourly;
