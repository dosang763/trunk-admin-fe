import { DISPLAY_TYPE } from "@/app/utils/enum";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  DragStartEvent,
  KeyboardSensor,
  MouseSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import classNames from "classnames";
import {
  MouseEventHandler,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { uuid } from "uuidv4";
import { WebtoonComicsService } from "../../API/WebtoonComicsService";
import { getGenreContent, getGenres } from "../../features/content/genre/genreSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { IComicsDisplay } from "../../shared/types/comics";
import { Button } from "../bases/Button";
import ButtonAddNew from "../commons/ButtonAddNew";
import { ComicsItemProps } from "../commons/ComicItem";
import ConfigurationSection from "../commons/ConfigurationSection";
import DropDownIcon from "../icons/DropDownIcon";
import { DnDGridSortable } from "./DnD";
import { NoData } from "./NoData";

import { DataSactionItem } from "@/app/features/content/genre/genreType";
import { CSS } from "@dnd-kit/utilities";
import _ from "lodash";
import { Input } from "../bases/Input";

const scrollToError = () => {
  setTimeout(() => {
    document
      .getElementsByClassName("triangle")?.[0]
      ?.closest(".bg-white")
      ?.scrollIntoView({ behavior: "smooth" });
  }, 0);
};

const autoFill = (arr: IComicsDisplay[]) => {
  return Array(5)
    .fill({ id: uuid(), itemNew: true })
    .map((v, i) => (arr[i] ? arr[i] : { ...v, id: uuid() }));
};

type TComicsById = { [key: number]: IComicsDisplay[] };
type TErrorById = { [key: number]: string };

export const GenreDisplay = () => {
  const dispatch = useAppDispatch();
  //
  const [updating, setUpdating] = useState(false);
  const [idsGenre, setIdsGenre] = useState<number[]>([]);
  const [comicsById, setComicsById] = useState<TComicsById>({});
  const [errsById, setErrsById] = useState<TErrorById>({});
  const { genres, sections, isLoading } = useAppSelector((state) => state.genre);

  useEffect(() => {
    dispatch(getGenres({ type: "display" }));
  }, [dispatch]);

  useEffect(() => {
    dispatch(getGenreContent({ limit: 5, type: "display" }));
  }, [dispatch]);

  const genreOptions = useMemo(() => {
    return [
      { label: "Genre", value: 0 },
      ...genres.map((genre) => ({
        label: genre.name,
        value: genre.id,
      })),
    ];
  }, [genres]);

  useEffect(() => {
    setIdsGenre(sections.map((v) => v.id));
  }, [sections]);

  // const getGenreDisplay = async () => {
  //   try {
  //     setLoading(true);
  //     const res = await WebtoonComicsService.getDisplayWithGenres();
  //     const data = res.data.data.genres?.map((i) => {
  //       return {
  //         ...i,
  //         displays: autoFill(i.displays),
  //       };
  //     });
  //     setIdsGenre(data.map((v) => v.id));
  //     setComicsById((preV) => {
  //       const comicsById = data.reduce((acc, current) => {
  //         acc[current.id] = current.displays;
  //         return acc;
  //       }, {} as TComicsById);

  //       return { ...preV, ...comicsById };
  //     });
  //   } catch (error) {
  //     console.log("Error fetching genre display:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  // useEffect(() => {
  //   getGenreDisplay();
  // }, []);

  const existGenre0 = useCallback(() => {
    return idsGenre.includes(0);
  }, [idsGenre]);

  const checkGenreEmptyItem = useCallback(() => {
    const checkBlank: {
      id: number;
      isBlank: boolean;
    } = { id: -1, isBlank: false };
    //
    Object.keys(comicsById).forEach((k) => {
      // if (Number(k) === 0) return; // No check genre `0` = blank
      if (checkBlank.isBlank) return;

      checkBlank.id = Number(k);
      // checkBlank.isBlank = comicsById[Number(k)].every((i) => i.itemNew);
    });

    return checkBlank;
  }, [comicsById]);

  const handleUpdate = useCallback(() => {
    // Check exist genre
    if (existGenre0()) {
      setErrsById((preV) => ({ ...preV, 0: "The field is required" }));
      scrollToError();
      return;
    }
    // Check comic blank item
    const hasRowBlank = checkGenreEmptyItem();
    if (hasRowBlank.isBlank) {
      setErrsById({ [hasRowBlank.id]: "Minimum number of comics is 1" });
      scrollToError();
      return;
    }
    // Check has `errsById`
    if (Object.keys(errsById).filter((v) => errsById[Number(v)].length > 0).length > 0) {
      scrollToError();
      return;
    }
    // Loading
    setUpdating(true);
    const merged = Object.values(comicsById).flatMap((arr) =>
      arr.filter((item) => !item.itemNew).map((v, index) => ({ contentId: v.id, order: index + 1 }))
    );
    WebtoonComicsService.putDisplay({
      displays: merged,
      type: DISPLAY_TYPE.GENRE_DISPLAY,
    })
      .then((d) => {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Changes saved",
            description: "All your changes have been saved",
            type: "success",
          })
        );
      })
      .catch(() => {
        toastMessageActions.addToastMessage({
          title: "Update unsuccessfully",
          description: "Invalid config",
          type: "danger",
        });
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [checkGenreEmptyItem, comicsById, dispatch, errsById, existGenre0]);

  const handleRemoveGenre = (idGenre: number) => {
    // Remove ids
    setIdsGenre((ids) => ids.filter((id) => id !== idGenre));
    // Remove comics
    setComicsById((data) => {
      delete data[idGenre];
      return { ...data };
    });
    // Remove error
    setErrsById((errorsById) => {
      delete errorsById[idGenre];
      return errorsById;
    });
  };

  const handleAddComics = (item: IComicsDisplay, idGenre: number) => {
    if (idGenre === 0) {
      setErrsById((err) => ({ ...err, [idGenre]: "The field is required" }));
      return;
    } else {
      setErrsById((err) => ({ ...err, [idGenre]: "" }));
    }

    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/search-comics",
        idsSelected: comicsById[idGenre].map((i) => i.id),
        filterDefault: {
          genre: idGenre,
        },
        onActionHandler: (data: IComicsDisplay[]) => {
          setComicsById((prev) => {
            prev[idGenre] = autoFill([...prev[idGenre].filter((i) => !i.itemNew), ...data]);
            return { ...prev };
          });
        },
      })
    );
  };

  const handleRemoveComics = (item: IComicsDisplay, idGenre: number) => {
    setComicsById((data) => {
      data[idGenre] = autoFill(data[idGenre].filter((i) => i.id !== item.id));
      return { ...data };
    });
  };

  const handleSwapItem = (id: number, newArr: IComicsDisplay[]) => {
    setComicsById((data) => {
      return { ...data, [id]: autoFill(newArr.filter((i) => !i.itemNew)) };
    });
  };

  const handleAddNew: MouseEventHandler<HTMLButtonElement> = (e) => {
    e.stopPropagation();
    // Check exits Genre = 0
    if (existGenre0()) {
      setErrsById((preV) => ({ ...preV, 0: "The field is required" }));
      scrollToError();
      return;
    }
    // Add new box genre
    setIdsGenre((ids) => [...ids, 0]);
    setComicsById((preV) => {
      preV[0] = autoFill([]);
      return { ...preV };
    });
  };

  const handleChangeGenre = (idNew: string | number, idOld: number, index: number) => {
    const idGNew = Number(idNew);
    if (idsGenre.includes(idGNew)) {
      setErrsById((err) => ({ ...err, [idOld]: "The genre already exists in the system" }));
      return;
    } else {
      setErrsById((err) => ({ ...err, [idOld]: "" }));
    }
    setIdsGenre((idsGenre) => {
      idsGenre[index] = Number(idNew);
      return [...idsGenre];
    });
    setComicsById((preV) => {
      if (preV[idOld]) {
        // Case change
        preV[idGNew] = autoFill([]); // [...preV[idOld]]; keep
        idGNew !== idOld && delete preV[idOld];
        return { ...preV };
      } else {
        // Case add new -> Fill 5 item blank
        preV[idGNew] = autoFill([]);
        return preV;
      }
    });
  };

  // const GenreItem = ({ id, index }: { id: number; index: number }) => {
  //   return (
  //     <table className="min-w-full border border-gray-300 divide-y divide-gray-200">
  //       <tbody className=" divide-y divide-gray-200">
  //         {/* Row 1 */}
  //         <tr className="bg-white">
  //           <td className="px-6 py-4 whitespace-nowrap border border-gray-300 w-1/5">
  //             <div className="flex items-center ">
  //               <Button
  //                 className="btn btn-primary btn-md mr-10"
  //                 onClick={() => {
  //                   handleRemoveGenre(id);
  //                 }}
  //               >
  //                 Delete
  //               </Button>
  //               <p className="text-lg">{index + 1} Genres</p>
  //             </div>
  //           </td>
  //           <td className="px-6 py-4 whitespace-nowrap border border-gray-300 w-4/5">
  //             <div className="flex items-center ">
  //               <TooltipWrapper message={errsById[id]}>
  //                 <SelectBox
  //                   defaultValue={id}
  //                   customClassName="w-[300px]"
  //                   options={genreOptions}
  //                   allowBlank={true}
  //                   placeholder="Genre"
  //                   onChange={(idNew) => handleChangeGenre(idNew, id, index)}
  //                 />
  //               </TooltipWrapper>
  //             </div>
  //           </td>
  //         </tr>
  //         {/* Row 2 */}
  //         <tr>
  //           <td className="px-6 py-4 whitespace-nowrap border border-gray-300" colSpan={2}>
  //             <BoxOrder
  //               items={comicsById[id]}
  //               swapItem={(newArr) => handleSwapItem(id, newArr)}
  //               onRemove={(item) => handleRemoveComics(item, id)}
  //               onAdd={(item) => handleAddComics(item, id)}
  //               genreId={id}
  //             />
  //           </td>
  //         </tr>
  //       </tbody>
  //     </table>
  //   );
  // };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id !== over.id) {
      const oldIndex = idsGenre.findIndex((i) => i === active.id);
      const newIndex = idsGenre.findIndex((i) => i === over.id);
      setIdsGenre((prev) => arrayMove(prev, oldIndex, newIndex));
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  return (
    <ConfigurationSection
      title="Section Display Management"
      isLoading={isLoading}
      isUpdating={updating}
      isButtonUpdate={true}
      onUpdateBtnClickedHandler={handleUpdate}
      additionalActionNode={<ButtonAddNew onClick={handleAddNew}>Add new Genres</ButtonAddNew>}
      contentProps={{
        className: "bg-[#f2f2f2]",
      }}
    >
      {/* {idsGenre && idsGenre.length > 0 ? (
        idsGenre.map((v, index) => <GenreItem key={v} id={v} index={index} />)
      ) : (
        <NoData />
      )} */}
      <div className="w-full overflow-hidden">
        {idsGenre && idsGenre.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={idsGenre.map((i) => i)} strategy={verticalListSortingStrategy}>
              <ul className="w-full">
                {idsGenre.map((item, index) => (
                  <SortableItem
                    key={item + index}
                    id={item}
                    index={index}
                    comicsById={comicsById}
                    handleSwapItem={handleSwapItem}
                    handleRemoveComics={handleRemoveComics}
                    handleAddComics={handleAddComics}
                    handleRemoveGenre={handleRemoveGenre}
                    item={_.find(sections, { id: item })}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        ) : (
          <NoData />
        )}
      </div>
    </ConfigurationSection>
  );
};

const SortableItem = ({
  key,
  id,
  index,
  comicsById,
  handleSwapItem,
  handleRemoveComics,
  handleAddComics,
  handleRemoveGenre,
  item,
}: {
  key: number;
  id: number;
  index: number;
  comicsById: TComicsById;
  handleSwapItem: (id: number, newArr: IComicsDisplay[]) => void;
  handleRemoveComics: (item: IComicsDisplay, idGenre: number) => void;
  handleAddComics: (item: IComicsDisplay, idGenre: number) => void;
  handleRemoveGenre: (id: number) => void;
  item?: DataSactionItem;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isDragging) {
      setOpen(false);
    }
  }, [isDragging]);

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform && { ...transform, scaleX: 1, scaleY: 1 }),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`rounded border bg-white shadow-sm ${isDragging ? "opacity-90" : "opacity-100"}`}
      {...attributes}
      key={key}
    >
      <div className="flex items-center justify-between p-3">
        <div className="flex items-center gap-3">
          {/* drag handle */}
          <button
            type="button"
            {...listeners}
            aria-label={`drag ${id}`}
            className="p-1 rounded hover:bg-slate-100"
          >
            ⠿
          </button>
          <div className="flex items-center">
            <Button
              className="btn btn-primary btn-md mr-10"
              onClick={() => {
                handleRemoveGenre(id);
              }}
            >
              Delete
            </Button>
            <p className="text-lg flex">{index + 1} Section</p>
          </div>
          <Input
            type="text"
            className="input-md input-border h-10 text-left font-semibold rounded-md w-[250px]"
            value={item?.name}
          />
        </div>

        <div
          className={classNames("transition-transform duration-300 rotate-0 cursor-pointer", {
            "rotate-[180deg]": open,
          })}
          onClick={() => setOpen((prev) => !prev)}
        >
          <DropDownIcon className="w-[24px] h-[24px]" />
        </div>
      </div>

      {open && (
        <div className="p-3 border-t bg-slate-50">
          <BoxOrder
            items={item?.contents as IComicsDisplay[]}
            swapItem={(newArr) => handleSwapItem(id, newArr)}
            onRemove={(item) => handleRemoveComics(item, id)}
            onAdd={(item) => handleAddComics(item, id)}
            genreId={id}
          />
        </div>
      )}
    </li>
  );
};

interface BoxOrderProps {
  items: IComicsDisplay[];
  swapItem: (items: IComicsDisplay[]) => void;
  onRemove: ComicsItemProps["onRemove"];
  onAdd: ComicsItemProps["onAdd"];
  genreId?: number;
}

const BoxOrder = ({ items, swapItem, onRemove, onAdd, genreId }: BoxOrderProps) => {
  const sensors = useSensors(useSensor(MouseSensor), useSensor(TouchSensor));
  function handleDragStart(_event: DragStartEvent) {
    // setActiveId(Number(event.active.id));
  }
  function handleDragCancel() {
    // setActiveId(null);
  }
  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over?.id);

      const newArr = arrayMove(items, oldIndex, newIndex);
      swapItem(newArr);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <SortableContext items={items} strategy={rectSortingStrategy}>
        <Grid columns={5}>
          {items?.slice(0, 5)?.map((item, index) => (
            <DnDGridSortable
              key={item.id}
              item={item}
              index={index}
              onRemove={onRemove}
              onAdd={onAdd}
              genreId={genreId}
            />
          ))}
        </Grid>
      </SortableContext>
    </DndContext>
  );
};

export function Grid({ children, columns }: PropsWithChildren & { columns: number }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, 228px)`,
        gridGap: 15,
        justifyContent: "center",
        padding: 10,
      }}
    >
      {children}
    </div>
  );
}
