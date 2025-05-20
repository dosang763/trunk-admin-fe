import {
  closestCenter,
  DndContext,
  DragEndEvent,
  DragStartEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext } from "@dnd-kit/sortable";
import {
  MouseEventHandler,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { isUuid, uuid } from "uuidv4";
import { WebtoonComicsService } from "../../API/WebtoonComicsService";
import { getGenres } from "../../features/content/genre/genreSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { IComicsDisplay } from "../../shared/types/comics";
import { Button } from "../bases/Button";
import SelectBox from "../bases/SelectBox";
import ButtonAddNew from "../commons/ButtonAddNew";
import { ComicsItemProps } from "../commons/ComicItem";
import ConfigurationSection from "../commons/ConfigurationSection";
import TooltipWrapper from "../TooltipWrapper";
import { DnDGridSortable } from "./DnD";
import { NoData } from "./NoData";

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
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [idsGenre, setIdsGenre] = useState<number[]>([2]);
  const [comicsById, setComicsById] = useState<TComicsById>({});
  const [errsById, setErrsById] = useState<TErrorById>({});
  //
  const { genres } = useAppSelector((state) => state.genre);

  useEffect(() => {
    dispatch(getGenres());
  }, [dispatch]);

  const genreOptions = useMemo(() => {
    return [
      { label: "Genre", value: 0 },
      ...genres.map((genre) => ({
        label: genre.title,
        value: genre.id,
      })),
    ];
  }, [genres]);

  useEffect(() => {
    setLoading(true);
    // Get all box genres by ids
    // Promise.all(idsGenre.map((v) => WebtoonComicsService.getDisplay({ type: "genre" })))
    //     .then((d) => {
    //         const data = d.reduce((r, item, index) => {
    //             r[idsGenre[index]] = autoFill(item.data);
    //             return r;
    //         }, {} as TDataGenreById);
    //         setComicsById((preV) => ({ ...preV, ...data }));
    //     })
    //     .finally(() => {
    //         setLoading(false);
    //     });

    WebtoonComicsService.getDisplayWithGenres()
      .then((d) => {
        const ids: number[] = [];

        const data = d.data.reduce((r, item, index) => {
          ids.push(item.webtoonGenre.id);
          //
          r[item.webtoonGenre.id] = autoFill(
            item.arrangeWebtoonComics.map((i) => ({
              ...i,
              webtoonGenre: item.webtoonGenre,
            })),
          );
          return r;
        }, {} as TComicsById);

        setIdsGenre(ids);
        setComicsById((preV) => ({ ...preV, ...data }));
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const existGenre0 = useCallback(() => {
    let isRequire = false;
    //
    Object.keys(comicsById).forEach((k) => {
      if (isRequire) return;
      if (Number(k) === 0) isRequire = true; // No check genre `0` = blank
    });

    return isRequire;
  }, [comicsById]);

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
      checkBlank.isBlank = comicsById[Number(k)].every((i) => i.itemNew);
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
    //
    const webtoonComicIdsArr = idsGenre.map((k) => {
      return comicsById[k].filter((o) => !isUuid(String(o.id))).map((o) => o.id);
    });
    WebtoonComicsService.putDisplayWithGenres({
      webtoonComicIdsArr,
      webtoonGenresIds: idsGenre,
    })
      .then((d) => {
        if (d.data === true)
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Changes saved",
              description: "All your changes have been saved",
              type: "success",
            }),
          );
        else throw new Error();
      })
      .catch((e) => {
        toastMessageActions.addToastMessage({
          title: "Update unsuccessfully",
          description: "Invalid config",
          type: "danger",
        });
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [checkGenreEmptyItem, comicsById, dispatch, errsById, existGenre0, idsGenre]);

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
          webtoonGenresId: idGenre,
        },
        onActionHandler: (data: IComicsDisplay[]) => {
          setComicsById((preV) => {
            let indexDataSearch = 0;
            preV[idGenre] = preV[idGenre].map((i) => {
              const item =
                isUuid(String(i.id)) && data[indexDataSearch] ? data[indexDataSearch++] : i;
              return item;
            });
            return { ...preV };
          });
        },
      }),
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
      return { ...data, [id]: newArr };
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
    //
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

  const GenreItem = ({ id, index }: { id: number; index: number }) => {
    return (
      <table className="min-w-full border border-gray-300 divide-y divide-gray-200">
        <tbody className=" divide-y divide-gray-200">
          {/* Row 1 */}
          <tr className="bg-white">
            <td className="px-6 py-4 whitespace-nowrap border border-gray-300 w-1/5">
              <div className="flex items-center ">
                <Button
                  className="btn btn-primary btn-md mr-10"
                  onClick={() => {
                    handleRemoveGenre(id);
                  }}
                >
                  Delete
                </Button>
                <p className="text-lg">{index + 1} Genres</p>
              </div>
            </td>
            <td className="px-6 py-4 whitespace-nowrap border border-gray-300 w-4/5">
              <div className="flex items-center ">
                <TooltipWrapper message={errsById[id]}>
                  <SelectBox
                    defaultValue={id}
                    customClassName="w-[300px]"
                    options={genreOptions}
                    allowBlank={true}
                    placeholder="Genre"
                    onChange={(idNew) => handleChangeGenre(idNew, id, index)}
                  />
                </TooltipWrapper>
              </div>
            </td>
          </tr>
          {/* Row 2 */}
          <tr>
            <td className="px-6 py-4 whitespace-nowrap border border-gray-300" colSpan={2}>
              <BoxOrder
                items={comicsById[id]}
                swapItem={(newArr) => handleSwapItem(id, newArr)}
                onRemove={(item) => handleRemoveComics(item, id)}
                onAdd={(item) => handleAddComics(item, id)}
                genreId={id}
              />
            </td>
          </tr>
        </tbody>
      </table>
    );
  };

  return (
    <>
      <ConfigurationSection
        title="Genre Display Management"
        isLoading={loading}
        isUpdating={updating}
        isButtonUpdate={true}
        onUpdateBtnClickedHandler={handleUpdate}
        additionalActionNode={
          <>
            <ButtonAddNew onClick={handleAddNew}>Add new Genres</ButtonAddNew>
          </>
        }
        contentProps={{
          className: "bg-[#f2f2f2]",
        }}
      >
        {idsGenre.length > 0 ? (
          idsGenre.map((v, index) => <GenreItem key={v} id={v} index={index} />)
        ) : (
          <NoData />
        )}
      </ConfigurationSection>
    </>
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

  function handleDragStart(event: DragStartEvent) {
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
          {items
            ?.slice(0, 5)
            ?.map((item, index) => (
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
        // Grid
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, 228px)`,
        gridGap: 15,
        //
        justifyContent: "center",
        padding: 10,
      }}
    >
      {children}
    </div>
  );
}
