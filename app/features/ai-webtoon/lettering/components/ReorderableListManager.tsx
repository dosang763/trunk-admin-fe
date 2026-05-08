import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import cn from "classnames";
import { useState } from "react";

import { Input } from "@/app/components/bases/Input";
import FormGrid from "@/app/components/commons/FormGrid";
import DeleteIcon from "@/app/components/icons/DeleteIcon";
import PlusIcon from "@/app/components/icons/PlusIcon";
import { GenreInfo } from "@/app/features/content/genre/genreType";

type Props = {
  type: string;
  title: string;
  items: GenreInfo[];
  setItems: (items: GenreInfo[]) => void;
  onCreate: (title: string) => Promise<void>;
  onDelete: (id: number) => void;
};

const reorder = <T,>(list: T[], startIndex: number, endIndex: number) => {
  const result = [...list];
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
};

export default function ReorderableListManager({
  type,
  title,
  items,
  setItems,
  onCreate,
  onDelete,
}: Props) {
  const [isCreating, setIsCreating] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [inputError, setInputError] = useState("");

  const handleCreate = async () => {
    const trimmed = inputValue.trim();
    if (!trimmed) {
      setInputError("The field is required");
      return;
    }

    const duplicate = items.find((item) => item.title.toLowerCase() === trimmed.toLowerCase());
    if (duplicate) {
      setInputError(`This item already exists (line ${items.indexOf(duplicate) + 1})`);
      return;
    }

    try {
      await onCreate(trimmed);
      setInputValue("");
      setIsCreating(false);
      setInputError("");
    } catch {
      setInputError("Something went wrong");
    }
  };

  return (
    <div className="flex flex-col mb-10">
      <div className="flex justify-end mb-4">
        <button
          className="btn btn-md btn-secondary min-w-[250px] font-bold"
          onClick={() => setIsCreating(true)}
        >
          + Add New {title}
        </button>
      </div>
      <FormGrid
        rows={[
          <FormGrid.Column
            key={type}
            title={title}
            item={
              <ul className="flex flex-col gap-2">
                <DragDropContext
                  onDragEnd={(result) => {
                    if (!result.destination) return;
                    const reordered = reorder(items, result.source.index, result.destination.index);
                    setItems(reordered);
                  }}
                >
                  <Droppable droppableId={`${title}-list`}>
                    {(provided) => (
                      <div ref={provided.innerRef} {...provided.droppableProps}>
                        {items.map((item, index) => (
                          <Draggable
                            key={item.id}
                            draggableId={String(item.id)}
                            index={index}
                            isDragDisabled={isCreating}
                          >
                            {(provided) => (
                              <li
                                className="py-1"
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                              >
                                <div className="flex items-center gap-2 max-w-[50%]">
                                  <div
                                    className={cn(
                                      "flex-1",
                                      isCreating ? "cursor-text" : "cursor-grab"
                                    )}
                                  >
                                    {index + 1}. {item.title}
                                  </div>
                                  {!item.isDefault && (
                                    <div
                                      className="opacity-30 cursor-pointer w-5"
                                      onClick={() => onDelete(item.id)}
                                    >
                                      <DeleteIcon className="fill-[#171717]" />
                                    </div>
                                  )}
                                </div>
                              </li>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>

                {isCreating && (
                  <li className="flex items-center gap-2 max-w-[50%]">
                    <Input
                      className={cn(
                        "input-border rounded-xl px-3 w-full",
                        inputError && "!border-red-400"
                      )}
                      value={inputValue}
                      onChange={(e) => {
                        setInputValue(e.target.value);
                        setInputError("");
                      }}
                    />
                    <div className="flex gap-2 opacity-30">
                      <div className="w-5 cursor-pointer" onClick={handleCreate}>
                        <PlusIcon className="fill-[#171717]" />
                      </div>
                      <div
                        className="w-5 cursor-pointer"
                        onClick={() => {
                          setIsCreating(false);
                          setInputValue("");
                          setInputError("");
                        }}
                      >
                        <DeleteIcon className="fill-[#171717]" />
                      </div>
                    </div>
                  </li>
                )}

                {inputError && isCreating && (
                  <li>
                    <p className="text-red-500">{inputError}</p>
                  </li>
                )}
              </ul>
            }
          />,
        ]}
      />
    </div>
  );
}
