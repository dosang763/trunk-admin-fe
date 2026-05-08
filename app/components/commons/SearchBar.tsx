import { default as classNames, default as cn } from "classnames";
import React, { useCallback, useEffect, useState } from "react";
import { TTransDetailData } from "../../features/transDetail/transDetailAPI";
import { TUserSortBy } from "../../features/user/userAPI";
import { IPlayer } from "../../features/user/userSlice";
import { useAppSelector } from "../../hooks/common";
import useDebounce from "../../hooks/useDebounce";
import { shortenString } from "../../utils/format";
import { Input } from "../bases/Input";
import CloseSmallIcon from "../icons/CloseSmallIcon";
import FolderIcon from "../icons/FolderIcon";
import SearchIcon from "../icons/SearchIcon";
import { TAdmin } from "@/app/shared/types/adminManagement.type";

type searchField = "username" | "email" | "role" | "social_id";

interface IProps {
  handleSubmitQuery: (key: string) => void;
  textNoResult?: string;
  placeHolder?: string;
  filterField?: {
    label: string;
    key: string;
  }[];
  callbackApi?: (
    keyword: string,
    page?: number,
    limit?: number,
    sortBy?: TUserSortBy,
    direction?: "ASC" | "DESC"
  ) => Promise<{
    total: number;
    data: TAdmin[] | IPlayer[] | TTransDetailData[] | { address: number }[];
  } | null>;
  setPreKeySearch?: (key: string) => void;
  customClass?: string;
  textSearchAll?: string;
  defaultValue?: string;
  isHaveHeaderTab?: boolean;
  handleEnterSearch?: () => void;
}

interface ISearchResult extends TAdmin {
  address: string;
  social_id: string;
}

const SearchBar = ({
  handleSubmitQuery,
  textNoResult,
  placeHolder,
  filterField,
  callbackApi,
  setPreKeySearch,
  textSearchAll,
  defaultValue,
  isHaveHeaderTab = true,
  customClass,
  handleEnterSearch,
}: IProps) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [keyword, setKeyword] = useState<string>(defaultValue || "");
  const keySearch = useDebounce(keyword, 200);
  const [searchResult, setSearchResult] = useState<ISearchResult[]>([]);
  const { headerTab } = useAppSelector((state) => state.claim);

  const handleChangeVisibleDropdown = useCallback((isVisible: boolean) => {
    setIsVisible(isVisible);
  }, []);

  const handleOnSearchChanged = useCallback(
    (e: React.ChangeEvent<HTMLInputElement> | undefined) => {
      const value = e ? e.target.value : "";
      handleChangeVisibleDropdown(true);
      handleSubmitQuery(value.trimStart());
      setKeyword(value.trimStart());
    },
    [handleChangeVisibleDropdown, handleSubmitQuery]
  );

  const handleClickItemSearch = useCallback(
    (key: string) => {
      handleSubmitQuery(key);
      setKeyword(key);
      setPreKeySearch && setPreKeySearch(key);
      setIsVisible(false);
    },
    [handleSubmitQuery, setPreKeySearch]
  );
  const handleKeyUp = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.code === "Enter" || event.keyCode === 13) {
        handleClickItemSearch(keyword);
        handleEnterSearch && handleEnterSearch();
      }
    },
    [handleClickItemSearch, handleEnterSearch, keyword]
  );

  useEffect(() => {
    (async () => {
      if (keySearch.length >= 3) {
        if (!callbackApi) return;
        const dataCallback = await callbackApi(keySearch, 1);
        if (!dataCallback) return;
        setSearchResult(dataCallback.data as ISearchResult[]);
      }
    })();
  }, [callbackApi, keySearch]);

  useEffect(() => {
    if (isHaveHeaderTab) setKeyword("");
  }, [headerTab]);

  return (
    <div className="block w-fit h-10 justify-self-end self-center">
      <div className="relative justify-self-end self-center">
        <Input
          type="text"
          id="search-bar"
          className={classNames(
            "search-border py-[8px] px-11 text-sm",
            "placeholder:text-[14px] placeholder:leading-5 placeholder:text-[#171717]/30",
            "max-w-[253px]",
            customClass ? customClass : ""
          )}
          placeholder={placeHolder || ""}
          value={keyword}
          minLength={1}
          maxLength={100}
          onChange={handleOnSearchChanged}
          onKeyUp={handleKeyUp}
        />
        <div
          className={classNames(
            "btn rounded-none border-0 flex justify-center items-center absolute left-0 top-0",
            "h-10 ml-[14px] mr-[10px] cursor-default"
          )}
        >
          <div className="h-icon-sm grow-0 shrink-0 w-5 flex justify-center items-center">
            <SearchIcon className="fill-icon-dark cursor-default" />
          </div>
        </div>
        <div
          className={classNames(
            "btn rounded-none border-0 flex justify-center items-center absolute right-0 top-0",
            "h-10 mr-[14px] ml-[10px] cursor-default"
          )}
        >
          <div
            className="h-icon-sm grow-0 shrink-0 w-5 flex justify-center items-center"
            onClick={() => {
              if (!keyword) return;
              handleOnSearchChanged(undefined);
            }}
          >
            <CloseSmallIcon className={cn("fill-icon-dark", { hidden: !keyword })} />
          </div>
        </div>
      </div>
      {isVisible && keyword.length >= 3 && (
        <div className="shadow-[0px_4px_20px_rgba(0,0,0,0.08)] bg-white absolute rounded-[10px] w-[253px] z-10 mt-1">
          {searchResult.length && filterField ? (
            <>
              {filterField.map((filter, i: number) => {
                return (
                  <div key={i}>
                    <div className="font-bold text-[#171717]/90 text-[14px] leading-5 opacity-50 py-1 px-4 mt-1">
                      {filter.label}
                    </div>
                    {searchResult
                      .filter((item) =>
                        item[filter.key as searchField]
                          ?.toLowerCase()
                          ?.includes(keySearch.trim().toLowerCase())
                      )
                      .slice(0, 4)
                      .map((item, index: number) => {
                        return (
                          <div
                            key={index}
                            className={cn(
                              "mt-1 px-4 py-[10px] text-[14px] leading-5 text-[#171717]/90",
                              "hover:bg-[rgba(23,23,23,0.07)] cursor-pointer",
                              "flex flex-row items-center justify-start gap-2"
                            )}
                            onClick={() =>
                              handleClickItemSearch(item[filter.key as searchField] || "")
                            }
                          >
                            <div className="w-[27px] h-[27px]">
                              {/* {item?.social && (
                                <div
                                  className={
                                    listLoginSNS.find((ele) => ele.type === item.social?.type)
                                      ?.class
                                  }
                                >
                                  {listLoginSNS.find((ele) => ele.type === item.social?.type)?.icon}
                                </div>
                              )} */}
                            </div>
                            <pre className="font-primary">
                              {filter.key === "email" || filter.key === "social_id"
                                ? shortenString(item[filter.key as searchField] || "", 24)
                                : item[filter.key as searchField]}
                            </pre>
                          </div>
                        );
                      })}
                    <div className="mx-4 border-t border-[#171717]/10" />
                  </div>
                );
              })}
              <div
                className="text-[#171717]/90 text-[14px] leading-5 opacity-70 pt-1 pb-[10px] px-4 mt-1 cursor-pointer"
                onClick={() => handleClickItemSearch(keyword)}
              >
                {textSearchAll}
              </div>
            </>
          ) : (
            <div className="my-7 flex flex-col items-center justify-center">
              <FolderIcon className="w-[55px]" />
              <div className="mt-2 text-[#171717] opacity-30 text-[14px] leading-5">
                {textNoResult || "No Data"}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
