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
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { IComicsDisplay } from "../../shared/types/comics";
import ConfigurationSection from "../commons/ConfigurationSection";
import { DnDGridSortable } from "./DnD";
import { NoData } from "./NoData";
import { Input } from "../bases/Input";
import { otherStatAsyncActions } from "../../features/configuration/otherStatSlice";

export const ToomicsPartnerDisplay = () => {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [comics, setComics] = useState<IComicsDisplay[]>([]);
  const { otherStat } = useAppSelector((state) => state.otherStat);
  const [isShowToomicsComics, setIsShowToomicsComics] = useState<number>(1);

  useEffect(() => {
    // setIsShowToomicsComics(otherStat.isShowToomicsComics ? 1 : 0);
  }, [otherStat]);

  useEffect(() => {
    setLoading(true);
    dispatch(otherStatAsyncActions.fetchOtherStat());
    WebtoonComicsService.getDisplayToomicsPartner()
      .then((d) => {
        setComics(d.data);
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
    // setUpdating(true);
    // WebtoonComicsService.putDisplay({
    //   type: "toomics",
    //   webtoonComicIds: comics.map((v) => v.id),
    // }).finally(() => {
    //   setUpdating(false);
    // });
    // dispatch(
    //   otherStatAsyncActions.updateOtherStat({
    //     isShowToomicsComics: !!isShowToomicsComics,
    //   })
    // );
  };

  return (
    <>
      <ConfigurationSection
        title="Partnered Webtoons - Toomics Management"
        isLoading={loading}
        isUpdating={updating}
        isButtonUpdate={true}
        onUpdateBtnClickedHandler={handleUpdate}
        additionalActionNode={
          <div className="pr-12">
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-2">
                <Input
                  id="on"
                  type="radio"
                  value={1}
                  checked={isShowToomicsComics === 1}
                  onChange={() => setIsShowToomicsComics(1)}
                  className="w-5 h-5 cursor-pointer"
                />
                <label htmlFor="on" className="cursor-pointer">
                  ON
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  id="off"
                  type="radio"
                  value={0}
                  checked={isShowToomicsComics === 0}
                  onChange={() => setIsShowToomicsComics(0)}
                  className="w-5 h-5 cursor-pointer"
                />
                <label htmlFor="off" className="cursor-pointer">
                  OFF
                </label>
              </div>
            </div>
          </div>
        }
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
