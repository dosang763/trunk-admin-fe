import { IColumn } from "@/app/components/commons/Table";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import classNames from "classnames";
import React from "react";
import FolderIcon from "@/app/components/icons/FolderIcon";
import LoadingIcon from "@/app/components/icons/LoadingIcon";

interface SortableRowProps {
  id: string;
  children: React.ReactNode;
  isDraggable?: boolean;
}

const SortableRow = ({ id, children, isDraggable = false }: SortableRowProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const childrenArray = React.Children.toArray(children);

  return (
    <tr
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={classNames("border-b border-gray-200 hover:bg-gray-50 last:border-b-0", {
        "bg-gray-100": isDragging,
      })}
    >
      {isDraggable ? (
        <>
          {childrenArray[0]}
          <td className="px-4 py-3 text-center overflow-hidden" style={{ width: "60px" }}>
            <div
              {...listeners}
              className="flex items-center justify-center cursor-grab active:cursor-grabbing"
            >
              ⠿
            </div>
          </td>
          {childrenArray.slice(1)}
        </>
      ) : (
        children
      )}
    </tr>
  );
};

interface DraggableTableProps<Item> {
  columns: Array<IColumn<Item>>;
  data: Item[];
  loading?: boolean;
  customDisplayData?: string;
  isDisplayHeaderCenter?: boolean;
  // Drag-drop specific props
  isDraggable?: boolean;
  onDragEnd?: (result: any) => void;
  // No data props
  isDisplayWhenNoData?: boolean;
  textNoDataSearch?: string;
  isQuery?: boolean;
}

export default function DraggableTable<Item extends { id: number }>({
  columns,
  data,
  loading,
  customDisplayData,
  isDisplayHeaderCenter,
  // Drag-drop specific props
  isDraggable = false,
  onDragEnd,
  // No data props
  isDisplayWhenNoData = true,
  textNoDataSearch,
  isQuery = false,
}: DraggableTableProps<Item>) {
  return (
    <div className="w-full overflow-hidden relative border rounded-[9px] mb-5">
      <table className="w-full bg-white table-fixed">
        <thead className="bg-[#171717]/[0.03] text-[#171717]/50">
          <tr>
            {/* NO (index) column */}
            <th className="px-4 pt-3.5 pb-2 text-[14px] text-center" style={{ width: "60px" }}>
              <div className="flex items-center justify-center">
                <span>No</span>
              </div>
            </th>
            {/* Drag column after NO */}
            {isDraggable && (
              <th className="px-4 pt-3.5 pb-2 text-[14px] text-center" style={{ width: "60px" }}>
                <div className="flex items-center justify-center">
                  <span>Drag</span>
                </div>
              </th>
            )}
            {/* Data columns */}
            {columns.map((column, index) => (
              <th
                key={index}
                className={classNames(
                  "px-4 pt-3.5 pb-2 text-[14px]",
                  {
                    "text-center": isDisplayHeaderCenter,
                  },

                  column.width ? `!w-[${column.width}]` : "min-w-auto",
                  column.customClassTd ? column.customClassTd : ""
                )}
                style={{
                  width: `calc((100% - ${60 + (isDraggable ? 60 : 0)}px) / ${columns.length})`,
                }}
              >
                <div
                  className={classNames("flex items-center gap-x-1", {
                    "justify-center": isDisplayHeaderCenter,
                  })}
                >
                  <span>{column.title}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              {/* Add +1 colSpan for NO column */}
              <td colSpan={columns.length + (isDraggable ? 1 : 0) + 1} className="px-4 py-[63.5px]">
                <div className="flex justify-center items-center min-h-[30vh]">
                  <div className="w-[34px] h-[37px] animate-spin">
                    <LoadingIcon className="w-full h-full" />
                  </div>
                </div>
              </td>
            </tr>
          ) : data.length > 0 ? (
            data.map((item, rowIndex) => {
              // Build NO cell for row index
              const isLastRow = rowIndex === data.length - 1;
              const noCell = (
                <td
                  className={classNames("px-4 py-3 text-center overflow-hidden", {
                    "border-b border-gray-200": !isLastRow,
                  })}
                >
                  <div className={classNames("w-full", customDisplayData)}>
                    {/* Use an inner non-flex wrapper to enable ellipsis */}
                    <span className="block max-w-full min-w-0 truncate">
                      {(item as any)?.order ?? rowIndex + 1}
                    </span>
                  </div>
                </td>
              );

              const rowContent = columns.map((column, colIndex) => (
                <td
                  key={colIndex}
                  className={classNames("px-4 py-3 overflow-hidden", {
                    "border-b border-gray-200": !isLastRow,
                  })}
                >
                  {/* Outer may be flex from customDisplayData; keep content inside a non-flex wrapper */}
                  <div className={classNames("w-full h-full text-center", customDisplayData)}>
                    {column.render ? (
                      // For rendered content, allow flexible children but ensure shrink via min-w-0
                      <div className="flex min-w-0 w-full h-full text-center justify-center">
                        {column.dataIndex
                          ? column.render(item[column.dataIndex as keyof Item], item, rowIndex)
                          : column.render(undefined, item, rowIndex)}
                      </div>
                    ) : (
                      // For plain text content, apply truncation inside a non-flex wrapper
                      <div className="block max-w-full min-w-0 truncate text-center">
                        {column.dataIndex ? (item as any)[column.dataIndex] : ""}
                      </div>
                    )}
                  </div>
                </td>
              ));

              if (isDraggable) {
                return (
                  <SortableRow key={item.id} id={item.id.toString()} isDraggable={isDraggable}>
                    {noCell}
                    {rowContent}
                  </SortableRow>
                );
              } else {
                return (
                  <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50 last:border-b-0">
                    {noCell}
                    {rowContent}
                  </tr>
                );
              }
            })
          ) : (
            <tr>
              {/* Add +1 colSpan for NO column */}
              <td colSpan={columns.length + (isDraggable ? 1 : 0) + 1} className="px-4 py-[63.5px]">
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
}
