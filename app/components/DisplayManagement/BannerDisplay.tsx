import { DISPLAY_TYPE, TAB_DISPLAY_MANAGEMENT } from "@/app/utils/enum";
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
  Dispatch,
  PropsWithChildren,
  SetStateAction,
  useCallback,
  useEffect,
  useState,
} from "react";
import { WebtoonComicsService } from "../../API/WebtoonComicsService";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../hooks/common";
import { IComicsDisplay } from "../../shared/types/comics";
import ButtonAddNew from "../commons/ButtonAddNew";
import { ComicsItemProps } from "../commons/ComicItem";
import ConfigurationSection from "../commons/ConfigurationSection";
import { DnDGridSortableBanner } from "./DnD";
import { NoData } from "./NoData";

export const BannerDisplay = ({ activeTab }: { activeTab: TAB_DISPLAY_MANAGEMENT }) => {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [comics, setComics] = useState<IComicsDisplay[]>([]);

  const getBannerDisplay = async () => {
    setLoading(true);
    try {
      const res = await WebtoonComicsService.getDisplayMainBanner(
        undefined,
        activeTab === TAB_DISPLAY_MANAGEMENT.ADULT
      );
      setComics(res.data.data.displays);
    } catch (error) {
      console.log("Error fetching main banner display:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBannerDisplay();
  }, [activeTab]);

  const handleUpdate = useCallback(async () => {
    setUpdating(true);
    try {
      const res = await WebtoonComicsService.putDisplay({
        type:
          activeTab === TAB_DISPLAY_MANAGEMENT.ADULT
            ? DISPLAY_TYPE.MAIN_BANNER_ADULT
            : DISPLAY_TYPE.MAIN_BANNER_NONE_ADULT,
        displays: comics.map((v, index) => ({ contentId: v.content.id, order: index + 1 })),
      });

      if (!res?.data) {
        throw new Error("Invalid config");
      }

      dispatch(
        toastMessageActions.addToastMessage({
          title: "Changes saved",
          description: "All your changes have been saved",
          type: "success",
        })
      );
    } catch (error: any) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update unsuccessfully",
          description: error?.response?.data?.message || error?.message || "Invalid config",
          type: "danger",
        })
      );
    } finally {
      setUpdating(false);
    }
  }, [activeTab, comics, dispatch]);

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
                dispatch(
                  modalSliceActions.addToQueue({
                    type: "popup/search-comics",
                    idsSelected: comics?.map((i) => i.content.id) || [],
                    filterDefault: {
                      isAdult: activeTab === TAB_DISPLAY_MANAGEMENT.ADULT ? 2 : 3,
                      isMainBanner: true,
                    },
                    maxItems: 10,
                    onActionHandler: (data: IComicsDisplay[]) => {
                      setComics((c) => [...c, ...data]);
                    },
                    isBannerModal: true,
                  })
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
        <Grid columns={3}>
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
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, 636px)`,
        gridGap: 15,
        justifyContent: "center",
        padding: 10,
      }}
    >
      {children}
    </div>
  );
}
