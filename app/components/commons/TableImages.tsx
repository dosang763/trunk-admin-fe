import React, { useCallback, useEffect, useState } from "react";
import { Button } from "../bases/Button";
import { Input } from "../bases/Input";
import Pagination from "./Pagination";
import CloseChatIcon from "../icons/CloseChatIcon";
import FolderIcon from "../icons/FolderIcon";
import LoadingIcon from "../icons/LoadingIcon";
import classNames from "classnames";

export interface IColumn<Item> {
  title: string;
  dataIndex?: keyof Item;
  render?: (
    text?: Item[keyof Item],
    item?: Item,
    index?: number,
    onClickPreviewImage?: (url: string) => void
  ) => React.ReactNode;
}

export interface TableFilterParams {
  page?: number;
  size?: number;
  total?: number;
}

export interface ITable<Item> {
  columns: Array<IColumn<Item>>;
  data: Item[];
  loading?: boolean;
  showPagination?: boolean;
  filter?: TableFilterParams;
  onChangePage?: (page: number) => void;
  onChangeItemPerPage?: (size: number, currentPage: number) => void;
  displayCheckbox?: boolean;
  selectedIds?: number[];
  onPreviewImage?: (url: string) => void;
  onCheckboxChange?: (checkedList: boolean[]) => void;
  actionButtons?: string[];
  onActionButtonClick?: (key: string, checkedList?: number[]) => void;
  onSaveCheckBox?: (checkedList: number[], urls: string[]) => void;
  displayClose?: boolean;
  isDeleting?: boolean;
  setTotalItemsDeleted?: (total: number) => void;
}

export default function TableImages<Item>({
  columns,
  data,
  loading,
  showPagination = true,
  filter,
  onChangePage,
  onChangeItemPerPage,
  displayCheckbox = false,
  selectedIds,
  onPreviewImage,
  actionButtons,
  onActionButtonClick,
  onSaveCheckBox,
  displayClose = false,
  isDeleting = false,
  setTotalItemsDeleted,
}: ITable<Item>) {
  const [checkboxStates, setCheckboxStates] = useState<number[]>([]);
  const [checkboxUrls, setCheckboxUrls] = useState<string[]>([]);
  const [isDisableSave, setIsDisableSave] = useState<boolean>(false);

  const isAllSelected =
    data.length > 0 && data.every((item: any) => checkboxStates.includes(item.id));

  const handleCheckboxClick = useCallback((id: number, url: string) => {
    setCheckboxStates((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setCheckboxUrls((prev) =>
      prev.includes(url) ? prev.filter((item) => item !== url) : [...prev, url]
    );
  }, []);

  const handleToggleSelectAll = () => {
    const allIds = data.map((item: any) => item.id);
    setCheckboxStates(isAllSelected ? [] : allIds);
    setCheckboxUrls(isAllSelected ? [] : data.map((item: any) => item.url));
  };

  const handleSave = useCallback(() => {
    setIsDisableSave(true);
    onSaveCheckBox?.(checkboxStates, checkboxUrls);
  }, [checkboxStates, checkboxUrls, onSaveCheckBox]);

  useEffect(() => {
    if (selectedIds) {
      setCheckboxStates(selectedIds);
      const selectedUrls = data
        .filter((item: any) => selectedIds.includes(item.id))
        .map((item: any) => item.url);
      setCheckboxUrls(selectedUrls);
    }
  }, [selectedIds]);

  useEffect(() => {
    setTotalItemsDeleted?.(checkboxStates.length);
  }, [checkboxStates, setTotalItemsDeleted]);

  return (
    <>
      <div className="grid [grid-template-columns:repeat(10,minmax(90px,1fr))] mt-5 border rounded-[9px] p-4 gap-4 max-h-[600px] overflow-auto w-[1178px] max-w-full min-h-[134px]">
        {loading ? (
          <div className="col-span-10 w-full flex justify-center items-center min-h-[30vh]">
            <div className="w-[34px] h-[37px] animate-spin">
              <LoadingIcon />
            </div>
          </div>
        ) : data.length ? (
          data.map((item: any, rowIndex) => (
            <div
              className={classNames(
                "relative flex",
                {
                  "hidden": displayClose && checkboxStates.includes(item.id),
                }
              )}
              key={rowIndex}
            >
              {displayCheckbox && (
                <Input
                  type="checkbox"
                  checked={checkboxStates.includes(item.id)}
                  onChange={() => handleCheckboxClick(item.id, item.url)}
                  className="w-5 h-5 cursor-pointer absolute top-[-10px] left-[-10px] z-10"
                />
              )}
              {displayClose && (
                <Button
                  className=" cursor-pointer absolute top-[-10px] right-[-10px] z-10"
                  disabled={isDeleting}
                  onClick={() => handleCheckboxClick(item.id, item.url)}
                >
                  <CloseChatIcon />
                </Button>
              )}
              {columns.map((col, colIndex) => (
                <div
                  className={classNames(
                    "w-full",
                    {
                      "cursor-pointer": displayCheckbox,
                    }
                  )}
                  onClick={() => {
                    if (displayCheckbox) handleCheckboxClick(item.id, item.url);
                  }}
                  key={colIndex}>
                  {col.render
                    ? col.render(
                      col.dataIndex ? item[col.dataIndex] : undefined,
                      item,
                      rowIndex,
                      onPreviewImage
                    )
                    : col.dataIndex
                      ? (item[col.dataIndex] as any)
                      : ""}
                </div>
              ))}
            </div>
          ))
        ) : (
          <div className="col-span-10 w-full flex flex-col justify-center items-center py-16">
            <FolderIcon className="w-[129px]" />
            <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
          </div>
        )}
      </div>

      <div className="flex justify-between mt-5">
        {onSaveCheckBox && (
          <div className="flex gap-3">
            <Button
              type="submit"
              className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px]"
              disabled={checkboxStates.length === 0 || isDisableSave}
              onClick={handleSave}
            >
              Save
            </Button>
            {displayCheckbox && (
              <Button
                className="btn btn-primary px-6 py-2 rounded-lg gap-2 h-[40px]"
                disabled={data.length === 0 || isDisableSave}
                onClick={handleToggleSelectAll}
              >
                {isAllSelected ? "Deselect All" : "Select All"}
              </Button>
            )}
          </div>
        )}

        <div className="flex gap-2">
          {actionButtons?.map((label) => (
            <Button
              key={label}
              onClick={() => onActionButtonClick?.(label, checkboxStates)}
              disabled={label === "Delete" && checkboxStates.length === 0}
              className="btn-primary px-3 h-10 rounded-lg"
            >
              {label}
            </Button>
          ))}
        </div>

        {showPagination && data.length > 0 && (
          <Pagination
            currentPage={filter?.page || 1}
            totalItems={filter?.total || 0}
            itemPerPage={filter?.size || 10}
            onChangePage={onChangePage}
            onChangeItemPerPage={onChangeItemPerPage}
            isShow40Page
          />
        )}
      </div>
    </>
  );
}
