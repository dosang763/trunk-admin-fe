import classNames from "classnames";
import LoadingIcon from "../icons/LoadingIcon";
import FolderIcon from "../icons/FolderIcon";

export interface IGridColumn<Item> {
  title: string;
  dataIndex?: keyof Item;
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
  width?: string;
  customHeaderTable?: string;
  customClassTd?: string;
  customWrapper?: string;
}

export interface IGridTable<Item> {
  columns: Array<IGridColumn<Item>>;
  data: Item[];
  customClass?: string;
  customClassTable?: string;
  customBodyTable?: string;
  isDisplayHeaderCenter?: boolean;
  loading?: boolean;
  isDisplayWhenNoData?: boolean;
  textNoDataSearch?: string;
  isQuery?: boolean;
}

const GridTable = <TData,>({
  columns,
  data,
  customClass,
  customClassTable,
  customBodyTable,
  isDisplayHeaderCenter,
  loading,
  isDisplayWhenNoData = true,
  textNoDataSearch,
  isQuery,
}: IGridTable<TData>) => {
  return (
    <div className={classNames("overflow-y-auto", customClass)}>
      <table
        className={classNames(
          "border-collapse border border-[#1717171a]",
          "w-full",
          customClassTable ? customClassTable : ""
        )}
      >
        <thead>
          {columns.map((column, index) => (
            <th
              className={classNames(
                "border",
                "px-4 pt-3.5 pb-2 text-[14px]",
                column.customHeaderTable
              )}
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
                  <span>{column.title}</span>
                </div>
              )}
            </th>
          ))}
        </thead>
        <tbody className={classNames("font-normal", customBodyTable)}>
          {loading ? (
            <tr>
              <td colSpan={columns.length + 1} className="px-4 py-[63.5px]">
                <div className="flex justify-center items-center min-h-[30vh]">
                  <div className="w-[34px] h-[37px] animate-spin ">
                    <LoadingIcon />
                  </div>
                </div>
              </td>
            </tr>
          ) : data?.length ? (
            data.map((item, rowIndex) => (
              <tr
                className={classNames("h-full border-b last:border-b-0 text-[#171717]/90")}
                key={rowIndex}
              >
                {columns.map((column, colIndex) => (
                  <td
                    className={classNames(
                      "px-4 py-3 h-full",
                      "border",
                      column.width ? `min-w-[${column.width}]` : "min-w-auto",
                      column.customClassTd ? column.customClassTd : ""
                    )}
                    key={colIndex}
                  >
                    {column.render ? (
                      <div
                        className={classNames(
                          "w-full h-full",
                          column.customWrapper ? column.customWrapper : ""
                        )}
                      >
                        {column.dataIndex
                          ? column.render(item[column.dataIndex], item, rowIndex)
                          : column.render(undefined, item, rowIndex)}
                      </div>
                    ) : (
                      <>{column.dataIndex ? item[column.dataIndex] : ""}</>
                    )}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length + 1} className="px-4 py-[63.5px]">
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
        </tbody>
      </table>
    </div>
  );
};

export default GridTable;
