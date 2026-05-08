import classNames from "classnames";
import React, { PropsWithChildren, useCallback, useEffect, useState } from "react";
import { TTotalBurning } from "../../features/transBurn/transBurnAPI";
import { shortenString } from "../../utils/format";
import { Button } from "../bases/Button";
import CheckBox from "../bases/CheckBox";
import CloseSmallIcon from "../icons/CloseSmallIcon";
import FolderIcon from "../icons/FolderIcon";
import LoadingIcon from "../icons/LoadingIcon";
import SortASCIcon from "../icons/SortASC";
import SortDESCIcon from "../icons/SortDESC";
import SortIcon from "../icons/SortIcon";
import Pagination from "./Pagination";
import { get } from "@/app/utils/utils";

export interface IColumn<Item> {
  title: string;
  dataIndex?: string;
  render?: (
    text?: Item[keyof Item],
    item?: Item,
    index?: number,
    onClickPreviewImage?: (url: string) => void
  ) => React.ReactNode;
  renderHeader?: (
    text?: Item[keyof Item],
    item?: Item,
    index?: number,
    onClickPreviewImage?: (url: string) => void
  ) => React.ReactNode;
  sortable?: boolean;
  displayError?: (index: number) => boolean;
  width?: string;
  customHeaderTable?: string;
  customClassTd?: string;
  customWrapper?: string;
  textAlign?: "left" | "center" | "right";
}

export interface ITable<Item> {
  columns: Array<IColumn<Item>>;
  data: Item[];
  showPagination?: boolean;
  displayTotal?: boolean;
  displayIndexNumber?: boolean;
  displayIndexNumberWithoutFilter?: boolean;
  filter?: TableFilterParams;
  additionalFilterComponent?: React.ReactNode;
  isQuery?: boolean;
  handleSort?: (params: string) => void;
  handleChangePage?: (params: number) => void;
  textNoDataSearch?: string;
  searchKeyword?: string;
  handleDeleteSeachKeyword?: (key: string) => void;
  handleChangeItemPerPage?: (params: number, currentPage: number) => void;
  isFixedSize?: boolean;
  isNeedMargin?: boolean;
  isBorderForNo?: boolean;
  customBodyTable?: string;
  customDisplayData?: string;
  isTHeadMemberDetail?: boolean;
  displayCheckbox?: boolean;
  hideCheckboxAll?: boolean;
  idsSelected?: number[];
  displayRegistionNumber?: boolean;
  isDisplayHeaderCenter?: boolean;
  isRevertIndexNumber?: boolean;
  isBurnTable?: boolean;
  totalBurning?: TTotalBurning;
  customClassForWrapper?: string;
  listBtnCheckbox?: string[];
  handleClickBtnCheckbox?: (key: string, listCheckbox?: boolean[]) => void;
  onClickPreviewImage?: (url: string) => void;
  getListCheckbox?: boolean;
  handleChecked?: (listActiveCheckbox: boolean[]) => void;
  isDisplayWhenNoData?: boolean;
  isPaddingBodyRow?: boolean;
  loading?: boolean;
  customClassForTable?: string;
  propertiesCheckForActiveTr?: string;
  customClassForNoTh?: string;
  customClassForCheckboxTd?: string;
  customClassForListBtn?: string;
  hideSizeOptions?: boolean;
  isPaddingXBodyRow?: boolean;
  hideGoPageInput?: boolean;
  customNoData?: string;
  onRowMouseEnter?: (id: number) => void;
  onRowMouseLeave?: () => void;
  hoveredRow?: number | null;
  selectedRow?: number | null;
  customerTheadClass?: string;
}

export type TableFilterParams = {
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: "ASC" | "DESC";
  total?: number;
  totalPage?: number;
};

export default function Table<Item>({
  columns,
  data,
  showPagination = true,
  displayTotal,
  displayIndexNumber = true,
  displayIndexNumberWithoutFilter = false,
  displayCheckbox = false,
  hideCheckboxAll = false,
  idsSelected,
  displayRegistionNumber = false,
  filter,
  additionalFilterComponent,
  isQuery = false,
  textNoDataSearch,
  handleSort,
  handleChangePage,
  searchKeyword,
  handleDeleteSeachKeyword,
  handleChangeItemPerPage,
  isFixedSize = false,
  isNeedMargin = true,
  isBorderForNo,
  customBodyTable,
  customDisplayData,
  isDisplayHeaderCenter,
  isRevertIndexNumber = false,
  isBurnTable = false,
  customClassForWrapper,
  totalBurning,
  listBtnCheckbox,
  handleClickBtnCheckbox,
  onClickPreviewImage,
  getListCheckbox,
  handleChecked,
  isDisplayWhenNoData = true,
  isPaddingBodyRow = true,
  loading,
  customClassForTable,
  propertiesCheckForActiveTr,
  customClassForNoTh,
  customClassForCheckboxTd,
  customClassForListBtn,
  hideSizeOptions = false,
  hideGoPageInput = false,
  isPaddingXBodyRow = false,
  customNoData,
  onRowMouseEnter,
  onRowMouseLeave,
  hoveredRow,
  selectedRow,
  customerTheadClass,
}: PropsWithChildren<ITable<Item>>) {
  const [listActiveCheckbox, setListActiveCheckbox] = useState<boolean[]>([]);
  const renderSortDirection = (field: string) => {
    if (filter?.sortBy === field) {
      switch (filter?.direction) {
        case "ASC":
          return <SortASCIcon className="fill-[#171717]/50" />;
        case "DESC":
          return <SortDESCIcon className="fill-[#171717]/50" />;
        default:
          return <SortIcon className="fill-[#171717]/50" />;
      }
    } else {
      return <SortIcon className="fill-[#171717]/50" />;
    }
  };

  const handleClickCheckbox = useCallback(
    (index: number, stateCheckboxAll?: boolean) => {
      if (index === -1) {
        setListActiveCheckbox(Array(data.length).fill(!stateCheckboxAll));
        return;
      }
      const cloneArr = [...listActiveCheckbox];
      cloneArr[index] = !cloneArr[index];
      setListActiveCheckbox(cloneArr);
    },
    [listActiveCheckbox, data.length]
  );

  useEffect(() => {
    if ((displayCheckbox && data.length > 0) || loading) {
      setListActiveCheckbox(Array(data.length).fill(false));
    }
  }, [data.length, displayCheckbox, loading]);

  useEffect(() => {
    handleChecked && handleChecked(listActiveCheckbox);
  }, [listActiveCheckbox]);

  return (
    <>
      <div
        className={classNames("flex items-baseline", {
          "justify-between": displayTotal,
          "mt-[10px] mb-[21px]": isNeedMargin,
        })}
      >
        <div className={classNames("flex items-baseline")}>
          {displayTotal && (
            <div className="text-black/50">
              Total: <b className="text-[#171717]">{filter?.total || 0}</b>
            </div>
          )}
          {searchKeyword && (
            <div className="bg-[rgba(23,23,23,0.08)] rounded flex flex-row items-center px-2 py-[2px] ml-2">
              <div className="font-normal text-sm text-[#171717]">{searchKeyword}</div>
              <div
                className="ml-2 w-3 h-3"
                onClick={() => {
                  handleDeleteSeachKeyword && handleDeleteSeachKeyword("");
                }}
              >
                <CloseSmallIcon />
              </div>
            </div>
          )}
        </div>
        {additionalFilterComponent}
      </div>
      <div
        className={classNames(
          "relative border rounded-[9px] overflow-auto",
          {
            "max-h-[60vh] overflow-y-auto scrollbar-thin": isFixedSize,
            "mb-5": isNeedMargin,
          },
          customClassForWrapper ? customClassForWrapper : ""
        )}
      >
        <table
          className={classNames("w-full text-left", customClassForTable ? customClassForTable : "")}
        >
          <thead
            className={classNames("bg-[#171717]/[0.03] text-[#171717]/50", {
              "border-b border-[#171717]/10": isBorderForNo,
              customerTheadClass,
            })}
          >
            <tr>
              {displayCheckbox && (
                <th className="px-4 pt-3.5 pb-2">
                  {!hideCheckboxAll && (
                    <CheckBox
                      checked={
                        listActiveCheckbox.every((ele) => ele) && data.length > 0 && !loading
                      }
                      onClick={() =>
                        handleClickCheckbox(
                          -1,
                          listActiveCheckbox.every((ele) => ele) && data.length > 0
                        )
                      }
                    />
                  )}
                </th>
              )}
              {displayRegistionNumber && (
                <th className="px-4 pt-3.5 pb-2 pl-[30px] text-[14px]">Number</th>
              )}
              {(displayIndexNumber || displayIndexNumberWithoutFilter) && (
                <th
                  className={classNames(
                    "px-4 pt-3.5 pb-2 text-[14px] border-[#171717]/10",
                    {
                      "border-r flex items-center justify-center leading-[30px]": isBorderForNo,
                    },
                    customClassForNoTh
                  )}
                >
                  No
                </th>
              )}
              {columns.map((column, index) => (
                <th
                  className={classNames("px-4 pt-3.5 pb-2 text-[14px]", column.customHeaderTable)}
                  key={index}
                  style={{
                    minWidth: column.width || "auto",
                  }}
                >
                  {column.renderHeader ? (
                    column.renderHeader()
                  ) : (
                    <div
                      className={classNames("flex items-center gap-x-1", {
                        "justify-center": isDisplayHeaderCenter,
                      })}
                    >
                      <span
                        className={classNames({
                          "cursor-pointer": column.sortable,
                        })}
                        onClick={() =>
                          column.sortable && handleSort ? handleSort(String(column.dataIndex)) : {}
                        }
                      >
                        {column.title}
                      </span>
                      {column.sortable && (
                        <span
                          onClick={() => (handleSort ? handleSort(String(column.dataIndex)) : {})}
                          className="cursor-pointer h-4"
                        >
                          {renderSortDirection(String(column.dataIndex))}
                        </span>
                      )}
                    </div>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={classNames("font-semibold ", customBodyTable)}>
            {loading ? (
              <tr>
                <td
                  colSpan={columns.length + 1 + (displayCheckbox ? 1 : 0)}
                  className={classNames("px-4 py-[63.5px]", customNoData ? customNoData : "")}
                >
                  <div className="flex justify-center items-center min-h-[30vh]">
                    <div className="w-[34px] h-[37px] animate-spin ">
                      <LoadingIcon className="w-full h-full" />
                    </div>
                  </div>
                </td>
              </tr>
            ) : data?.length ? (
              data.map((item, rowIndex) => (
                <tr
                  className={classNames("h-full border-b last:border-b-0 text-[#171717]/90", {
                    "bg-[#f2f2f2] font-[400]":
                      propertiesCheckForActiveTr && (item as any)[propertiesCheckForActiveTr],
                    "bg-blue-50":
                      hoveredRow === (item as any).id || selectedRow === (item as any).id,
                  })}
                  key={rowIndex}
                  onMouseEnter={() => onRowMouseEnter?.((item as any).id)}
                  onMouseLeave={() => onRowMouseLeave?.()}
                >
                  {displayCheckbox && (
                    <td className={classNames("px-4 pt-3.5 pb-2", customClassForCheckboxTd)}>
                      <CheckBox
                        disabled={idsSelected?.includes((item as any).id)}
                        onClick={() => handleClickCheckbox(rowIndex)}
                        checked={
                          listActiveCheckbox[rowIndex] || idsSelected?.includes((item as any).id)
                        }
                      />
                    </td>
                  )}
                  {displayRegistionNumber && <td className="px-4 py-[19px] pl-[30px]">100</td>}
                  {displayIndexNumber &&
                    (filter?.page && filter.total ? (
                      <td
                        className={classNames("px-4 py-[19px] text-[14px]", {
                          "border-r flex items-center justify-center leading-30": isBorderForNo,
                        })}
                      >
                        {!isRevertIndexNumber
                          ? (filter?.page - 1) * (filter.size || 10) + rowIndex + 1 < 10
                            ? `0${(filter?.page - 1) * (filter.size || 10) + rowIndex + 1}`
                            : `${(filter?.page - 1) * (filter.size || 10) + rowIndex + 1}`
                          : filter?.total - ((filter?.page - 1) * (filter.size || 10) + rowIndex) <
                            10
                          ? `0${
                              filter?.total - ((filter?.page - 1) * (filter.size || 10) + rowIndex)
                            }`
                          : filter?.total - ((filter?.page - 1) * (filter.size || 10) + rowIndex)}
                      </td>
                    ) : (
                      <td
                        className={classNames("px-4 py-[19px] text-[14px]", {
                          "border-r flex items-center justify-center leading-30": isBorderForNo,
                        })}
                      >
                        {!isRevertIndexNumber
                          ? rowIndex + 1 < 10
                            ? `${rowIndex + 1}`
                            : `${rowIndex + 1}`
                          : data.length - rowIndex < 10
                          ? `0${data.length - rowIndex}`
                          : `${data.length - rowIndex}`}
                      </td>
                    ))}

                  {displayIndexNumberWithoutFilter ? (
                    <td
                      className={classNames("px-4 py-[19px] text-[14px]", {
                        "border-r flex items-center justify-center leading-30": isBorderForNo,
                      })}
                    >
                      {!isRevertIndexNumber
                        ? rowIndex + 1 >= 10
                          ? `${rowIndex + 1}`
                          : `0${rowIndex + 1}`
                        : data.length - rowIndex < 10
                        ? `0${data.length - rowIndex}`
                        : `${data.length - rowIndex}`}
                    </td>
                  ) : null}
                  {columns.map((column, colIndex) => (
                    <td
                      className={classNames(
                        "px-4 h-full",
                        { "px-0": isPaddingXBodyRow },
                        {
                          "py-[19px]": isPaddingBodyRow,
                          "bg-[#F8D9D8]": column.displayError && column.displayError(rowIndex),
                          "border-r": column.dataIndex && isBorderForNo,
                          "border-[#171717]/10 leading-[30px]": isBorderForNo,
                        },
                        column.width ? `min-w-[${column.width}]` : "min-w-auto",
                        column.customClassTd ? column.customClassTd : ""
                      )}
                      key={colIndex}
                    >
                      {column.render ? (
                        <div
                          className={classNames(
                            "w-full h-full",
                            customDisplayData,
                            column.customWrapper ? column.customWrapper : ""
                          )}
                        >
                          {column.dataIndex
                            ? column.render(
                                item[column.dataIndex as keyof Item],
                                item,
                                rowIndex,
                                onClickPreviewImage
                              )
                            : column.render(undefined, item, rowIndex, onClickPreviewImage)}
                        </div>
                      ) : (
                        <div className={customDisplayData}>
                          {column.dataIndex ? get(item, column.dataIndex, "") : ""}
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length + 1 + (displayCheckbox ? 1 : 0)}
                  className="px-4 py-[63.5px]"
                >
                  <div className="flex flex-col justify-center items-center">
                    {isDisplayWhenNoData && (
                      <>
                        <FolderIcon className="w-[129px]" />
                        <div className="mt-3 text-[#171717]/30 text-sm font-normal">
                          {isQuery ? textNoDataSearch : "No Data"}
                        </div>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            )}
            {isBurnTable && data.length > 0 && filter?.page === filter?.totalPage ? (
              <tr className="h-full border-b last:border-b-0 text-[#171717]/90">
                <td className="px-4 py-[19px] text-center" colSpan={4}>
                  Total
                </td>
                <td className="px-4 py-[19px] text-center">
                  {shortenString(Number(totalBurning?.totalBurnSGT).toString(), 6)}
                </td>
                <td className="px-4 py-[19px] text-center">
                  {shortenString(Number(totalBurning?.totalBurnSRT).toString(), 6)}
                </td>
                <td></td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <div className={classNames("flex justify-between", customClassForListBtn)}>
        <div className="flex gap-[5px]">
          {listBtnCheckbox &&
            listBtnCheckbox.length > 0 &&
            listBtnCheckbox.map((ele) => (
              <Button
                key={ele}
                onClick={() =>
                  handleClickBtnCheckbox &&
                  handleClickBtnCheckbox(ele, getListCheckbox ? listActiveCheckbox : [])
                }
                disabled={ele === "Delete" && listActiveCheckbox.every((ele) => ele === false)}
                className={classNames(
                  "even:btn-primary odd:btn-secondary font-input px-3 h-[40px] py-[10px] rounded-lg",
                  listBtnCheckbox.length === 1 ? "!btn-primary" : ""
                )}
              >
                {ele}
              </Button>
            ))}
        </div>
        <div>
          {data.length > 0 && showPagination && (
            <Pagination
              currentPage={filter?.page || 1}
              totalItems={filter?.total || 0}
              itemPerPage={filter?.size || 10}
              onChangePage={handleChangePage}
              onChangeItemPerPage={handleChangeItemPerPage}
              hideSizeOptions={hideSizeOptions}
              hideGoPageInput={hideGoPageInput}
              // className="mt-2.5"
            />
          )}
        </div>
      </div>
    </>
  );
}
