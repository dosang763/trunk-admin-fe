import React, { useCallback, useEffect, useMemo, useState } from "react";
import classNames from "classnames";
import { usePagination, DOTS } from "../../hooks/usePagination";
import SelectBox from "../bases/SelectBox";
import { Input } from "../bases/Input";
import NextPageIcon from "../icons/NextPageIcon";
import BackPageIcon from "../icons/BackPageIcon";

const BUTTON_CONST = 3;
const SIBLING_COUNT = 1;

type TProps = {
  currentPage: number;
  totalItems: number;
  itemPerPage: number;
  onChangePage?: (page: number) => void;
  onChangeItemPerPage?: (itemPerPage: number, currentPage: number) => void;
  hideSizeOptions?: boolean;
  hideGoPageInput?: boolean;
  isShow40Page?: boolean;
  className?: string;
};

const pageSizeOptions = [
  {
    label: "10 / Page",
    value: 10,
  },
  {
    label: "20 / Page",
    value: 20,
  },
  {
    label: "40 / Page",
    value: 40,
  },
  {
    label: "50 / Page",
    value: 50,
  },
  {
    label: "100 / Page",
    value: 100,
  },
];

const Pagination: React.FC<TProps> = ({
  currentPage,
  totalItems,
  itemPerPage,
  onChangePage,
  onChangeItemPerPage,
  isShow40Page = false,
  hideSizeOptions = false,
  hideGoPageInput = false,
  className,
}) => {
  const buttonConst = BUTTON_CONST;
  const siblingCount = SIBLING_COUNT;
  const [pageInputed, setPageInputed] = useState<string>(currentPage.toString());

  const filteredPageSizeOptions = isShow40Page
    ? pageSizeOptions
    : pageSizeOptions.filter((option) => option.value !== 40);

  const totalPageCount = useMemo(
    () => Math.ceil(totalItems / itemPerPage),
    [totalItems, itemPerPage]
  );
  const paginationRange = usePagination({
    totalPageCount,
    buttonConst,
    siblingCount,
    currentPage,
  });

  const handleChangedCurrentPage = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (value === "0") return;
    if (value && /[^0-9]/g.test(value)) return;
    setPageInputed(event.target.value);
  }, []);

  const handleKeyUp = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (!onChangePage) return;
      if (!paginationRange?.length) return;
      if (event.code === "Enter" || event.keyCode === 13) {
        let pageReturn;
        if (!pageInputed) {
          pageReturn = 1;
        } else if (Number(pageInputed) > Number(paginationRange[paginationRange?.length - 1])) {
          pageReturn = Number(paginationRange[paginationRange?.length - 1]);
        } else {
          pageReturn = Number(pageInputed);
        }
        if (pageReturn === currentPage) return setPageInputed(String(pageReturn));
        return onChangePage(pageReturn);
      }
    },
    [currentPage, onChangePage, pageInputed, paginationRange]
  );

  const handleClickPage = useCallback(
    (page: number) => {
      if (!onChangePage) return;
      if (page === currentPage) return;
      onChangePage(page);
      setPageInputed(page.toString());
    },
    [currentPage, onChangePage]
  );

  const handleSelectItemPerPage = useCallback(
    (limit: number | string) => {
      if (!onChangeItemPerPage) return;
      if (limit === itemPerPage) return;
      onChangeItemPerPage(limit as number, 1);
      setPageInputed("1");
    },
    [onChangeItemPerPage, itemPerPage]
  );

  useEffect(() => {
    setPageInputed(currentPage.toString());
  }, [currentPage]);

  return (
    <ul className={classNames("flex justify-end items-center gap-x-2 mb-5", className)}>
      <li
        className={classNames(
          "border rounded w-[28px] h-[28px] flex justify-center items-center text-[#171717]/30 cursor-pointer",
          { invisible: currentPage === 1 }
        )}
        onClick={() => handleClickPage(currentPage - 1)}
      >
        <BackPageIcon />
      </li>
      {paginationRange?.map((item, index) => {
        if (item === DOTS) {
          return (
            <li
              key={index}
              className={classNames(
                "border rounded w-[28px] h-[28px] flex justify-center items-center text-[#171717]/30"
              )}
            >
              {DOTS}
            </li>
          );
        }

        return (
          <li
            className={classNames(
              "border rounded w-fit min-w-[28px] h-[28px] flex justify-center items-center cursor-pointer text-sm px-1",
              { "bg-[#DC413A] font-bold text-white border-0": currentPage === item },
              { "text-[#171717]/30": currentPage !== item }
            )}
            key={index}
            onClick={() => handleClickPage(Number(item))}
          >
            {item}
          </li>
        );
      })}
      <li
        className={classNames(
          "border rounded w-[28px] h-[28px] flex justify-center items-center text-[#171717]/30 cursor-pointer",
          { hidden: currentPage === totalPageCount || !paginationRange?.length }
        )}
        onClick={() => handleClickPage(currentPage + 1)}
      >
        <NextPageIcon />
      </li>
      {!hideSizeOptions && (
        <SelectBox
          options={filteredPageSizeOptions}
          allowBlank
          defaultValue={itemPerPage}
          customClassName={classNames(
            "border-[1px] rounded py-1 px-[6px]",
            "w-fit h-fit min-w-[97px]",
            "small-select"
          )}
          optionsClass="text-[14px] options"
          onChange={handleSelectItemPerPage}
        />
      )}

      {!hideGoPageInput && (
        <div
          className={classNames(
            "text-sm font-normal text-[#171717]/50",
            "flex flex-row items-center whitespace-nowrap"
          )}
        >
          Go to page
          <Input
            className={classNames(
              "border rounded w-[50px] h-[28px] px-2 ml-2",
              "first:odd:text-sm even:text-sm text-center",
              "text-[#171717]/50"
            )}
            maxLength={4}
            value={pageInputed}
            onChange={handleChangedCurrentPage}
            onKeyUp={handleKeyUp}
          />
        </div>
      )}
    </ul>
  );
};

export default Pagination;
