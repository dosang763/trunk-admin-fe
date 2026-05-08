import { default as classNames, default as cn } from "classnames";
import { useCallback, useEffect, useRef, useState } from "react";
import { listLoginSNS } from "../../constants/social";
import { IUnverifiedMembersFilter } from "../../features/unverifiedMembers/unverifiedMembersSlice";
import { IMemberListFilterParams, ISocial } from "../../features/user/userSlice";
import { Input } from "../bases/Input";
import CloseSmallIcon from "../icons/CloseSmallIcon";
// import FolderIcon from "../icons/FolderIcon";
import SearchIcon from "../icons/SearchIcon";
import { IPaymentHistoryFilterParams } from "@/app/features/Transaction/transactionSlice";
import { IRankingStatsFilter } from "@/app/features/statistics/statisticsSlice";

interface Props {
  handleChangeInput: (key: string) => void;
  filters?:
    | IMemberListFilterParams
    | IUnverifiedMembersFilter
    | IPaymentHistoryFilterParams
    | IRankingStatsFilter;
  placeHolder?: string;
  defaultValue?: string;
  showSuggestion?: boolean;
  callbackApi?: (text: string) => Promise<{
    total: number;
    data: Array<string | null>;
    social?: Array<ISocial | null> | false;
  } | null>;
  handleEnterSearch?: () => void;
  customClassName?: string;
}

const SearchTerm = ({
  handleChangeInput,
  filters,
  placeHolder,
  defaultValue,
  showSuggestion = true,
  callbackApi,
  handleEnterSearch,
  customClassName,
}: Props) => {
  const [keyword, setKeyword] = useState<string>(defaultValue || "");
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [suggestList, setSuggestList] = useState<Array<string | null>>([]);
  const [socialList, setSocialList] = useState<Array<ISocial | null>>([]);
  const rSearchRef = useRef<HTMLDivElement>(null);

  const handleOnSearchChanged = useCallback(
    (e: React.ChangeEvent<HTMLInputElement> | undefined) => {
      setIsVisible(true);
      const value = e ? e.target.value : "";
      handleChangeInput(value.trimStart());
      setKeyword(value.trimStart());
    },
    [handleChangeInput]
  );

  const handleSelectSearchKey = useCallback(
    (value: string) => {
      handleChangeInput(value.trimStart());
      setKeyword(value.trimStart());
      setIsVisible(false);
    },
    [handleChangeInput]
  );

  const handleKeyUp = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.code === "Enter" || event.keyCode === 13) {
        handleSelectSearchKey(keyword);
        handleEnterSearch && handleEnterSearch();
      }
    },
    [handleSelectSearchKey, handleEnterSearch, keyword]
  );

  const handleFocusSearchKey = useCallback(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: Event) => {
      if (rSearchRef.current && !rSearchRef.current?.contains(event.target as Node)) {
        setIsVisible(false);
      }
    };
    document.addEventListener("click", handleClickOutside, true);
    return () => {
      document.removeEventListener("click", handleClickOutside, true);
    };
  }, []);

  useEffect(() => {
    (async () => {
      if (keyword.length > 0) {
        if (!callbackApi || (filters?.searchBy === "id" && keyword.length < 3)) return;
        const dataCallback = await callbackApi(keyword);
        if (!dataCallback || !dataCallback.data) return;
        if (!filters || filters.searchBy !== "id") setSuggestList([...new Set(dataCallback.data)]);
        else setSuggestList(dataCallback.data);
        if (!dataCallback.social) return;
        setSocialList(dataCallback.social);
      }
    })();
  }, [callbackApi, keyword]);

  useEffect(() => {
    if (defaultValue === undefined) return;
    setKeyword(defaultValue);
  }, [defaultValue]);

  return (
    <div className="block w-fit h-10 justify-self-end self-center" ref={rSearchRef}>
      <div className="relative justify-self-end self-center">
        <Input
          type="text"
          id="search-bar"
          className={classNames(
            "search-border py-[8px] px-11 text-sm",
            "placeholder:text-[14px] placeholder:leading-5 placeholder:text-[#171717]/30 placeholder:capitalize",
            "max-w-[253px]",
            customClassName
          )}
          placeholder={placeHolder || ""}
          value={keyword}
          minLength={1}
          maxLength={100}
          onChange={handleOnSearchChanged}
          onFocus={handleFocusSearchKey}
          onKeyUp={handleKeyUp}
        />
        <div
          className={classNames(
            "btn rounded-none border-0 flex justify-center items-center absolute left-0 top-0",
            "h-10 ml-[14px] mr-[10px] cursor-default"
          )}
        >
          <div className="h-icon-sm grow-0 shrink-0 w-5 flex justify-center items-center">
            <SearchIcon className="fill-icon-dark cursor-default w-full h-full" />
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
            <CloseSmallIcon className={cn("fill-icon-dark w-full h-full", { hidden: !keyword })} />
          </div>
        </div>
      </div>
      {keyword &&
        (filters && filters.searchBy === "id" ? keyword.length >= 3 : true) &&
        isVisible &&
        showSuggestion && (
          <div className="shadow-[0px_4px_20px_rgba(0,0,0,0.08)] bg-white absolute rounded-[10px] w-[253px] z-10 mt-1">
            {suggestList.length > 0 ? (
              <>
                {suggestList.slice(0, 5).map((item, index) => {
                  return (
                    <div key={index} className={item ? "" : "hidden"}>
                      {item && (
                        <div
                          className={classNames(
                            "mt-1 px-4 py-[10px] text-[14px] leading-5 text-[#171717]/90",
                            "hover:bg-[rgba(23,23,23,0.07)] cursor-pointer",
                            "flex flex-row items-center justify-start gap-2"
                          )}
                          onClick={() => handleSelectSearchKey(item.toString())}
                        >
                          {socialList[index] && (
                            <div className="w-[27px] h-[27px]">
                              <div
                                className={
                                  listLoginSNS.find((ele) => ele.type === socialList[index]?.type)
                                    ?.class
                                }
                              >
                                {
                                  listLoginSNS.find((ele) => ele.type === socialList[index]?.type)
                                    ?.icon
                                }
                              </div>
                            </div>
                          )}
                          <pre className="font-primary whitespace-nowrap text-ellipsis overflow-hidden">
                            {item}
                          </pre>
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            ) : (
              // <div className="my-7 flex flex-col items-center justify-center">
              //   <FolderIcon className="w-[55px]" />
              //   <div className="mt-2 text-[#171717] opacity-30 text-[14px] leading-5">No Data</div>
              // </div>
              <></>
            )}
          </div>
        )}
    </div>
  );
};

export default SearchTerm;
