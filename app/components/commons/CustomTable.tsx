import classNames from "classnames";
import cn from "classnames";
import { TOverallStatistics } from "../../features/overallStatistics/overallStatisticsAPI";

interface Props {
  listHeader: TTrTable[];
  listBody: TTrTable[];
  customClass?: string;
  isStickyHeader?: boolean;
  customClassTable?: string;
  hoverLineTable?: boolean;
}

export type TTrTable = {
  listTd: ITableCol<TOverallStatistics>[];
};

export interface ITableCol<Item> {
  rowSpan?: number;
  columnSpan?: number;
  customClass?: string;
  dataIndex?: keyof Item;
  render?: (text?: Item[keyof Item], index?: number, item?: Item) => React.ReactNode;
  sortable?: boolean;
  displayError?: (index: number) => boolean;
  width?: string;
  value?: string;
  customStyle?: Record<string, unknown>;
}

const CustomTable = ({
  listHeader,
  listBody,
  customClass,
  isStickyHeader,
  customClassTable,
  hoverLineTable,
}: Props) => {
  return (
    <div className={classNames("overflow-y-auto", customClass ? customClass : "")}>
      <table
        className={cn(
          "border-[1px] border-solid border-[#1717171a] w-full",
          customClassTable ? customClassTable : "",
        )}
      >
        <thead>
          {listHeader.map((tr: TTrTable, index) => (
            <tr key={index}>
              {tr.listTd.map((th, index) =>
                th.render && !th.value ? (
                  th.render(th.value, index)
                ) : (
                  <th
                    className={cn(
                      "py-2 bg-[#f8f8f8] border border-solid border-[#1717171a] text-sm text-[#17171780] font-[600]",
                      `min-w-[${th.width ? th.width : "80px"}]`,
                      th.customClass ? th.customClass : "",
                      isStickyHeader ? "sticky top-0 z-[2] border-t-0 border-l-0" : "",
                    )}
                    style={th.customStyle}
                    rowSpan={th.rowSpan}
                    colSpan={th.columnSpan}
                    key={index}
                  >
                    {th.value}
                  </th>
                ),
              )}
            </tr>
          ))}
        </thead>
        <tbody>
          {listBody.length > 0 &&
            listBody.map((tr, index) => (
              <tr className={cn(hoverLineTable && "hover:bg-[#f5f5f5]")} key={index}>
                {tr.listTd.map((td, i) => td.render && td.render(td.value, i))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
};

export default CustomTable;
