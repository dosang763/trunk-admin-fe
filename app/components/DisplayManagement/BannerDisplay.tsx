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
import { Dispatch, PropsWithChildren, SetStateAction, useEffect, useState } from "react";
import { WebtoonComicsService } from "../../API/WebtoonComicsService";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../hooks/common";
import { IComicsDisplay } from "../../shared/types/comics";
import ButtonAddNew from "../commons/ButtonAddNew";
import { ComicsItemProps } from "../commons/ComicItem";
import ConfigurationSection from "../commons/ConfigurationSection";
import { DnDGridSortable, DnDGridSortableBanner } from "./DnD";
import { NoData } from "./NoData";

export const BannerDisplay = () => {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [comics, setComics] = useState<IComicsDisplay[]>([]);

  useEffect(() => {
    setLoading(true);
    WebtoonComicsService.getDisplayMenuBanner()
      .then((d) => {
        setComics(d.data);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleUpdate = () => {
    setUpdating(true);
    //
    WebtoonComicsService.putDisplay({
      type: "main_menu",
      webtoonComicIds: comics.map((v) => v.id),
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
  };

  const handleRemove: ComicsItemProps["onRemove"] = (item) => {
    setComics((arr) => arr.filter((i) => i.id !== item.id));
  };

  return (
    <>
      <ConfigurationSection
        title="Main Banner Display Management"
        isLoading={loading}
        isUpdating={updating}
        isButtonUpdate={true}
        onUpdateBtnClickedHandler={handleUpdate}
        additionalActionNode={
          <>
            <ButtonAddNew
              onClick={(e) => {
                e.stopPropagation();
                //
                dispatch(
                  modalSliceActions.addToQueue({
                    type: "popup/search-comics",
                    idsSelected: comics.map((i) => i.id),
                    onActionHandler: (data: IComicsDisplay[]) => {
                      setComics((c) => [...c, ...data]);
                    },
                  }),
                );
              }}
            >
              Add
            </ButtonAddNew>
          </>
        }
        contentProps={{
          className: "bg-[#f2f2f2]",
        }}
      >
        <BoxOrder items={comics} swapItem={setComics} onRemove={handleRemove} />
      </ConfigurationSection>
    </>
  );
};

interface BoxOrderProps {
  items: IComicsDisplay[];
  swapItem: Dispatch<SetStateAction<IComicsDisplay[]>>;
  onRemove: ComicsItemProps["onRemove"];
}

const BoxOrder = ({ items, swapItem, onRemove }: BoxOrderProps) => {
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
      swapItem((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over?.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }

  if (items.length === 0) return <NoData />;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <SortableContext items={items} strategy={rectSortingStrategy}>
        <Grid columns={6}>
          {items.map((item, index) => (
            <DnDGridSortableBanner key={item.id} item={item} index={index} onRemove={onRemove} />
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
