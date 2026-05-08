import { get } from "@/app/utils/utils";
import classNames from "classnames";
import { useMemo, useState } from "react";
import FolderIcon from "../icons/FolderIcon";
import LoadingIcon from "../icons/LoadingIcon";
import Pagination from "./Pagination";

export type TableFilterParams = {
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: "ASC" | "DESC";
  total?: number;
  totalPage?: number;
};

export interface Column<TData> {
  field: keyof TData;
  headerName: string;
  width?: number;
  align?: "right" | "center";
  format?: (value: string | number) => React.ReactNode;
  colSpan?: number;
  rowSpan?: number;
  isStickyHeader?: boolean;
  classNameCell?: string;
}

export type TableCellAlign = "center" | "inherit" | "right" | "left" | "justify" | undefined;

export type CustomTableColumnDef<TData> = {
  children?: React.ReactNode;
  field: "" | Path<TData>;
  lineRow?: number;
  bodyAlign?: "left" | "center" | "right" | undefined;
  render?: (rowItem: TData) => React.ReactNode;
} & Omit<Column<TData>, "field">;

type RowDef<TData> = { id: number | string } & TData;
type Path<T> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends object ? `${K}` | `${K}.${Path<T[K]>}` : `${K}`;
    }[keyof T & string]
  : never;

type CustomTableProps<TData> = {
  columns: CustomTableColumnDef<TData>[];
  rows: RowDef<TData>[];
  filter?: TableFilterParams;
  count?: number;
  page?: number;
  rowsPerPage?: number;
  hoverLineTable?: boolean;
  hideSizeOptions?: boolean;
  handleChangePage?: (page: number) => void;
  handleChangeItemPerPage?: (params: number, currentPage: number) => void;
  showPagination?: boolean;
  loading?: boolean;
  customClass?: string;
  customClassTable?: string;
  rowEndDecorator?: (((data: TData[], index: number) => React.ReactNode) | null)[];
  classNameRoot?: string;
  rowEndDecoratorClassName?: string;
};

const CustomTable = <TData,>({
  hoverLineTable,
  filter,
  hideSizeOptions = false,
  handleChangeItemPerPage,
  handleChangePage,
  columns,
  rows,
  showPagination = false,
  loading = false,
  customClass,
  customClassTable,
  rowEndDecorator,
  classNameRoot,
  rowEndDecoratorClassName,
}: CustomTableProps<TData>) => {
  const [indexHovered, setIndexHovered] = useState<number>(-1);
  const isRowExist = useMemo(() => rows.length !== 0, [rows]);
  const tHeadList = useMemo(() => {
    return columns.reduce((prev, current) => {
      if (prev[current.lineRow || 1]) {
        prev[current.lineRow || 1].push(current);
      } else {
        prev[current.lineRow || 1] = [current];
      }
      return prev;
    }, {} as Record<number, CustomTableColumnDef<TData>[]>);
  }, [columns]);

  const columnsByName = useMemo(() => {
    return columns.filter((col) => col.field);
  }, [columns]);

  return (
    <div className={classNames(classNameRoot)}>
      <div className={classNames("overflow-y-auto", customClass)}>
        <table className={classNames("border-collapse border", "w-full", customClassTable)}>
          <thead>
            {Object.values(tHeadList).map((thead, index) => (
              <tr key={`thead${index}`}>
                {thead.map((item, indexThead) => (
                  <td
                    key={item.headerName + indexThead}
                    className={classNames(
                      "border py-2 bg-[#f8f8f8] text-sm text-[#17171780] font-[600]",
                      "min-w-[80px]",
                      item.isStickyHeader && "sticky left-0 z-[4] ",
                      item.classNameCell
                    )}
                    align={item.align || "center"}
                    colSpan={item.colSpan}
                    rowSpan={item.rowSpan}
                  >
                    {item.children || item.headerName}
                  </td>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-4">
                  <div className="flex justify-center items-center min-h-[30vh]">
                    <div className="animate-spin">
                      <LoadingIcon />
                    </div>
                  </div>
                </td>
              </tr>
            ) : isRowExist ? (
              rows?.map((row, index) => (
                <tr
                  key={index}
                  style={{
                    height: 33,
                  }}
                  className={classNames(hoverLineTable && "hover:bg-[#f5f5f5]")}
                >
                  {columnsByName.map((col, i) => {
                    return col.field ? (
                      <td
                        key={i}
                        align={col.bodyAlign || "center"}
                        style={{
                          backgroundColor: i === indexHovered && hoverLineTable ? "#f5f5f5" : "",
                        }}
                        onMouseEnter={() => setIndexHovered(i)}
                        onMouseLeave={() => setIndexHovered(-1)}
                        className={classNames(
                          "font-primary min-w-[80px] px-1.5 py-1 border border-t-0 border-l-0",
                          col.isStickyHeader && "sticky left-0 z-[4] bg-white",
                          // ele.Date === "Total" && "bg-[#fff] h-[33px] border-t-[1px]",
                          // index === 0 && "bg-[#fff] z-[1]",
                          col.classNameCell
                        )}
                      >
                        {col.render
                          ? col.render(row)
                          : col.format
                          ? col.format(get(row, col.field)?.toString())
                          : get(row, col.field)?.toString()}
                      </td>
                    ) : null;
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + 1} className="px-4">
                  <div className="flex flex-col justify-center items-center min-h-[30vh]">
                    <>
                      <FolderIcon className="w-[129px]" />
                      <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
                    </>
                  </div>
                </td>
              </tr>
            )}
            {!loading && rowEndDecorator?.some(Boolean) && rows && rows.length > 0 && (
              <tr>
                {columnsByName.map((_column, colIndex) => (
                  <td
                    key={colIndex}
                    className={classNames(
                      "font-primary min-w-[80px] px-1.5 py-1 border text-center border-t-0 border-l-0",
                      colIndex === 0 && "sticky left-0 z-[4] bg-white",
                      rowEndDecoratorClassName
                    )}
                  >
                    {rowEndDecorator[colIndex]?.(rows, colIndex)}
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-5">
        {showPagination && (
          <Pagination
            currentPage={filter?.page || 1}
            totalItems={filter?.total || 0}
            itemPerPage={filter?.size || 10}
            onChangePage={handleChangePage}
            onChangeItemPerPage={handleChangeItemPerPage}
            hideSizeOptions={hideSizeOptions}
          />
        )}
      </div>
    </div>
  );
};

export default CustomTable;
