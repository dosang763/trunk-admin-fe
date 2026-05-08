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
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../hooks/common";
import { IComicsDisplay } from "../../shared/types/comics";
import ConfigurationSection from "../commons/ConfigurationSection";
import { DnDGridSortable } from "./DnD";
import { NoData } from "./NoData";
import { DISPLAY_TYPE, TAB_DISPLAY_MANAGEMENT } from "@/app/utils/enum";

export const PopularDisplay = ({ activeTab }: { activeTab: TAB_DISPLAY_MANAGEMENT }) => {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [comics, setComics] = useState<IComicsDisplay[]>([]);

  useEffect(() => {
    setLoading(true);
    WebtoonComicsService.getDisplayPopular()
      .then((d) => {
        setComics(d.data.data.displays);
      })
      .catch(() => {
        toastMessageActions.addToastMessage({
          title: "Update unsuccessfully",
          description: "Invalid config",
          type: "danger",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleUpdate = () => {
    setUpdating(true);
    WebtoonComicsService.putDisplay({
      type: DISPLAY_TYPE.POPULAR_DISPLAY,
      displays: comics
        .slice(0, 10)
        .map((v, index) => ({ contentId: v.content.id, order: index + 1 })), // Update only 10 item first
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
  };

  return (
    <>
      <ConfigurationSection
        title="Popular Order Management"
        isLoading={loading}
        isUpdating={updating}
        isButtonUpdate={true}
        onUpdateBtnClickedHandler={handleUpdate}
        contentProps={{
          className: "bg-[#f2f2f2]",
        }}
      >
        <BoxOrder items={comics} swapItem={setComics} />
      </ConfigurationSection>
    </>
  );
};

interface BoxOrderProps {
  items: IComicsDisplay[];
  swapItem: Dispatch<SetStateAction<IComicsDisplay[]>>;
}

const BoxOrder = ({ items, swapItem }: BoxOrderProps) => {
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
        <Grid columns={5}>
          {items.map((item, index) => (
            <DnDGridSortable key={item.id} item={item} index={index} />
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
