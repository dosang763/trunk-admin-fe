import {
  closestCenter,
  DndContext,
  DragEndEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  memo,
  MouseEventHandler,
  PropsWithChildren,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { v4 as uuidv4 } from "uuid";
import { WebtoonComicsService } from "../../API/WebtoonComicsService";
import { getGenreContent } from "../../features/content/genre/genreSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { IComicsDisplay } from "../../shared/types/comics";
import { Button } from "../bases/Button";
import ButtonAddNew from "../commons/ButtonAddNew";
import { ComicsItemProps } from "../commons/ComicItem";
import ConfigurationSection from "../commons/ConfigurationSection";

import { CSS } from "@dnd-kit/utilities";
import { Input } from "../bases/Input";
import { DnDGridSortable } from "./DnD";
import { NoData } from "./NoData";
import { TAB_DISPLAY_MANAGEMENT } from "@/app/utils/enum";

const autoFill = (arr: IComicsDisplay[]) => {
  return Array(5)
    .fill({ id: uuidv4(), itemNew: true })
    .map((v, i) => (arr[i] ? { ...arr[i], itemNew: false } : { ...v, id: uuidv4() }));
};

interface GenreSection {
  id: number;
  name: string;
  adultName: string;
  type: string;
  order: number;
  contentCount: number;
  contents?: IComicsDisplay[];
  displays?: IComicsDisplay[];
}

interface GenreDisplayState {
  sections: GenreSection[];
  errors: { [key: number]: string };
}

interface GenreItemProps {
  section: GenreSection;
  index: number;
  error?: string;
  onRemoveGenre: (idGenre: number) => void;
  onSectionNameChange: (id: number, name: string) => void;
  onSwapItem: (id: number, newArr: IComicsDisplay[]) => void;
  onRemoveComics: (item: IComicsDisplay, idGenre: number) => void;
  onAddComics: (item: IComicsDisplay, idGenre: number) => void;
  activeTab: TAB_DISPLAY_MANAGEMENT;
}

const GenreItem = memo(
  ({
    section,
    index,
    error,
    onRemoveGenre,
    onSectionNameChange,
    onSwapItem,
    onRemoveComics,
    onAddComics,
    activeTab,
  }: GenreItemProps) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
      id: section.id,
    });

    const style: React.CSSProperties = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };

    const handleNameChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        onSectionNameChange(section.id, value);
      },
      [section.id, onSectionNameChange]
    );

    const handleRemoveGenre = useCallback(() => {
      onRemoveGenre(section.id);
    }, [section.id, onRemoveGenre]);

    const handleSwapItem = useCallback(
      (newArr: IComicsDisplay[]) => {
        onSwapItem(section.id, newArr);
      },
      [section.id, onSwapItem]
    );

    const handleRemoveComics = useCallback(
      (item: IComicsDisplay) => {
        onRemoveComics(item, section.id);
      },
      [section.id, onRemoveComics]
    );

    const handleAddComics = useCallback(
      (item: IComicsDisplay) => {
        onAddComics(item, section.id);
      },
      [section.id, onAddComics]
    );

    const displayItemsActiveTab = useCallback(
      (items?: IComicsDisplay[]) => {
        if (!items) return [];

        const filteredItems = items.filter((i) => i.itemNew !== true);

        if (activeTab === TAB_DISPLAY_MANAGEMENT.NON_ADULT) {
          return filteredItems.filter((i) => !i.isAdult) as IComicsDisplay[];
        } else if (activeTab === TAB_DISPLAY_MANAGEMENT.ADULT) {
          return filteredItems.filter((i) => i.isAdult) as IComicsDisplay[];
        }

        return filteredItems as IComicsDisplay[];
      },
      [activeTab]
    );

    // Build display items per active tab, fallback gracefully if displays undefined
    const baseItems = displayItemsActiveTab(section.displays ?? section.contents ?? []);
    const displayItems = autoFill(baseItems);

    return (
      <div ref={setNodeRef} style={style} {...attributes} className="mb-4">
        <table className="min-w-full border border-gray-300 divide-y divide-gray-200">
          <tbody className="divide-y divide-gray-200">
            <tr className="bg-white">
              <td className="px-6 py-4 whitespace-nowrap border border-gray-300 w-1/5">
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    {...listeners}
                    aria-label={`drag ${section.id}`}
                    className="p-1 rounded hover:bg-slate-100 cursor-grab"
                  >
                    ⠿
                  </Button>
                  <div className="flex items-center">
                    <Button className="btn btn-primary btn-md mr-10" onClick={handleRemoveGenre}>
                      Delete
                    </Button>
                    <p className="text-lg flex">{index + 1} Section</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap border border-gray-300 w-4/5">
                <div className="flex items-center">
                  <Input
                    type="text"
                    className="input-md input-border h-10 text-left font-semibold rounded-md w-[250px]"
                    value={section.name}
                    onChange={handleNameChange}
                    placeholder="Enter section name"
                  />
                  {error && <span className="text-red-500 ml-2">{error}</span>}
                </div>
              </td>
            </tr>
            <tr>
              <td className="px-6 py-4 whitespace-nowrap border border-gray-300" colSpan={2}>
                <BoxOrder
                  items={displayItems}
                  swapItem={handleSwapItem}
                  onRemove={handleRemoveComics}
                  onAdd={handleAddComics}
                  genreId={section.id}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }
);

GenreItem.displayName = "GenreItem";

export const GenreDisplay = ({ activeTab }: { activeTab: TAB_DISPLAY_MANAGEMENT }) => {
  const dispatch = useAppDispatch();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [updating, setUpdating] = useState(false);
  const [state, setState] = useState<GenreDisplayState>({
    sections: [],
    errors: {},
  });

  const { sections: apiSections, isLoading } = useAppSelector((state) => state.genre);

  // Validation functions
  const validateSectionName = useCallback(
    (name: string, sections: GenreSection[], currentId?: number): string => {
      const normalizedName = (name ?? "").trim();

      if (!normalizedName) {
        return "Section name is required";
      }

      if (normalizedName.length > 100) {
        return "Section name must be less than 100 characters";
      }

      // const isDuplicateName = sections.some(
      //   (section) =>
      //     (section.name ?? "").toLowerCase() === normalizedName.toLowerCase() &&
      //     section.id !== currentId
      // );
      // const isDuplicateAdultName = sections.some(
      //   (section) =>
      //     (section.adultName ?? "").toLowerCase() === normalizedAdultName.toLowerCase() &&
      //     section.id !== currentId
      // );

      // if ( || isDuplicateAdultName) {
      //   return "Section names must be unique";
      // }

      return "";
    },
    []
  );

  const validateAllSections = useCallback(
    (sections: GenreSection[]) => {
      const errors: { [key: number]: string } = {};
      let isValid = true;

      sections.forEach((section) => {
        const error = validateSectionName(section.name, sections, section.id);
        if (error) {
          errors[section.id] = error;
          isValid = false;
        }
      });

      return { errors, isValid };
    },
    [validateSectionName]
  );

  // Helper functions
  const updateSection = useCallback(
    (id: number, updates: Partial<GenreSection>) => {
      setState((prev) => {
        const updatedSections = prev.sections.map((section) =>
          section.id === id ? { ...section, ...updates } : section
        );

        // Validate the updated section when name changes
        const updatedSection = updatedSections.find((s) => s.id === id);
        if (updatedSection && updates.name !== undefined) {
          const error = validateSectionName(updatedSection.name, updatedSections, id);
          return {
            sections: updatedSections,
            errors: { ...prev.errors, [id]: error },
          };
        }

        return {
          ...prev,
          sections: updatedSections,
        };
      });
    },
    [validateSectionName]
  );

  const removeSection = useCallback((idGenre: number) => {
    setState((prev) => ({
      sections: prev.sections.filter((section) => section.id !== idGenre),
      errors: Object.fromEntries(
        Object.entries(prev.errors).filter(([key]) => Number(key) !== idGenre)
      ),
    }));
  }, []);

  const addSection = useCallback(
    (name: string = "New Section", adultNameParam?: string) => {
      const newSection: GenreSection = {
        id: Date.now() * -1,
        name,
        adultName: adultNameParam ?? name,
        type: activeTab === TAB_DISPLAY_MANAGEMENT.ADULT ? "display_adult" : "display",
        order: state.sections.length + 1,
        contentCount: 0,
        contents: [],
        displays: autoFill([]),
      };

      setState((prev) => {
        const newSections = [...prev.sections, newSection];
        const error = validateSectionName(name, newSections, newSection.id);

        return {
          sections: newSections,
          errors: { ...prev.errors, [newSection.id]: error },
        };
      });
    },
    [state.sections.length, validateSectionName, activeTab]
  );

  const reorderSections = useCallback((newSections: GenreSection[]) => {
    setState((prev) => ({
      ...prev,
      sections: newSections.map((section, index) => ({
        ...section,
        order: index + 1,
      })),
    }));
  }, []);

  useEffect(() => {
    const typeParam = activeTab === TAB_DISPLAY_MANAGEMENT.ADULT ? "display_adult" : "display";
    dispatch(getGenreContent({ limit: 10, type: typeParam }));
  }, [dispatch, activeTab]);

  useEffect(() => {
    if (apiSections && apiSections.length > 0) {
      const formattedSections: any[] = apiSections.map((section) => ({
        ...section,
        name: section?.name ?? "",
        adultName: section?.adultName ?? section?.name ?? "",
        displays: (section.contents as IComicsDisplay[]) || [],
      }));

      const { errors } = validateAllSections(formattedSections);

      setState({
        sections: formattedSections,
        errors,
      });
    }
  }, [apiSections, validateAllSections]);

  const handleUpdate = useCallback(async () => {
    // Validate all sections before update
    const { errors, isValid } = validateAllSections(state.sections);

    if (!isValid) {
      setState((prev) => ({ ...prev, errors }));
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Validation Error",
          description: "Please fix all errors before saving",
          type: "danger",
        })
      );
      return;
    }

    setUpdating(true);

    try {
      const currentApiSections = apiSections;
      const currentApiSectionIds = currentApiSections.map((s) => s.id);

      const sectionsToCreate = state.sections.filter((section) => section.id < 0);
      const sectionsToUpdate = state.sections.filter((section) => section.id > 0);

      const sectionsToDelete = currentApiSectionIds.filter(
        (apiId) => !state.sections.some((section) => section.id === apiId)
      );

    // Handle deleting sections
      for (const sectionId of sectionsToDelete) {
        await WebtoonComicsService.deleteGenreSection(sectionId);
      }

      const newGenres = sectionsToCreate.map((section) => ({
        name: section.name,
        adultName: section.adultName ?? section.name,
        type: activeTab === TAB_DISPLAY_MANAGEMENT.ADULT ? "display_adult" : "display",
        order: section.order,
        contents: dataBanner((section.displays || []).filter((d) => !d.itemNew)).map(
          (display, index) => ({
            contentId: display.id,
            order: index + 1,
          })
        ),
      }));

      const updateGenres = sectionsToUpdate.map((section) => ({
        genreId: section.id,
        name: section.name,
        adultName: section.adultName ?? section.name,
        order: section.order,
        contents: dataBanner((section.displays || []).filter((d) => !d.itemNew)).map(
          (display, index) => ({
            contentId: display.id,
            order: index + 1,
          })
        ),
      }));

      await WebtoonComicsService.updateGenreContents({ newGenres, updateGenres });

      dispatch(
        toastMessageActions.addToastMessage({
          title: "Changes saved",
          description: "All your changes have been saved successfully",
          type: "success",
        })
      );

      dispatch(
        getGenreContent({
          limit: 10,
          type: activeTab === TAB_DISPLAY_MANAGEMENT.ADULT ? "display_adult" : "display",
        })
      );
    } catch (err: any) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update failed",
          description: err?.response?.data?.message || "Something went wrong",
          type: "danger",
        })
      );
    } finally {
      setUpdating(false);
    }
  }, [state.sections, dispatch, validateAllSections, activeTab]);

  const handleRemoveGenre = useCallback(
    (idGenre: number) => {
      removeSection(idGenre);
    },
    [removeSection]
  );

  const dataBanner = useCallback(
    (displays: IComicsDisplay[]) => {
      if (activeTab === TAB_DISPLAY_MANAGEMENT.NON_ADULT) {
        return displays.filter((i) => !i.isAdult);
      } else if (activeTab === TAB_DISPLAY_MANAGEMENT.ADULT) {
        return displays.filter((i) => i.isAdult);
      }

      return displays;
    },
    [activeTab]
  );

  const handleAddComics = useCallback(
    (item: IComicsDisplay, idGenre: number) => {
      const section = state.sections.find((s) => s.id === idGenre);
      if (!section) return;
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/search-comics",
          idsSelected: dataBanner((section.displays || []).filter((i) => !i.itemNew)).map(
            (i) => i.id
          ),
          filterDefault: {
            isAdult: activeTab === TAB_DISPLAY_MANAGEMENT.ADULT ? 2 : 3,
            isMainBanner: false,
            genre: undefined,
          },
          maxItems: Math.max(
            0,
            5 - dataBanner((section.displays || []).filter((i) => !i.itemNew)).length
          ),
          onActionHandler: (data: IComicsDisplay[]) => {
            const currentItems = section.displays || [];
            const existingActiveItems = dataBanner(currentItems.filter((i) => !i.itemNew));
            const otherItems = currentItems
              .filter((i) => !i.itemNew)
              .filter((i) => (activeTab === TAB_DISPLAY_MANAGEMENT.ADULT ? !i.isAdult : i.isAdult));

            const mergedActive = [...existingActiveItems, ...data].slice(0, 5);

            updateSection(idGenre, {
              displays: [...mergedActive, ...otherItems],
            });
          },
        })
      );
    },
    [state.sections, dispatch, updateSection, activeTab, dataBanner]
  );

  const handleRemoveComics = useCallback(
    (item: IComicsDisplay, idGenre: number) => {
      const section = state.sections.find((s) => s.id === idGenre);
      if (!section) return;

      const currentItems = section.displays || [];
      const filteredItems = currentItems.filter((i) => i.id !== item.id);

      updateSection(idGenre, {
        displays: filteredItems.filter((i) => !i.itemNew),
      });
    },
    [state.sections, updateSection]
  );

  const handleSwapItem = useCallback(
    (id: number, newArr: IComicsDisplay[]) => {
      const section = state.sections.find((s) => s.id === id);
      if (!section) return;

      const activeItems = newArr.filter((i) => !i.itemNew);
      const otherItems = (section.displays || [])
        .filter((i) => !i.itemNew)
        .filter((i) => (activeTab === TAB_DISPLAY_MANAGEMENT.ADULT ? !i.isAdult : i.isAdult));

      updateSection(id, {
    // Persist reordering subset for current tab, keep others unchanged
        displays: [...activeItems, ...otherItems],
      });
    },
    [state.sections, updateSection, activeTab]
  );

  const handleSectionNameChange = useCallback(
    (id: number, name: string) => {
      updateSection(id, { name, adultName: name });
    },
    [updateSection]
  );

  const handleAddNew: MouseEventHandler<HTMLButtonElement> = useCallback(() => {
    addSection("New Section");

    setTimeout(() => {
      containerRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 100);
  }, [addSection]);

  const sensors = useSensors(useSensor(MouseSensor), useSensor(TouchSensor));

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;

      if (active.id !== over.id) {
        const oldIndex = state.sections.findIndex((s) => s.id === active.id);
        const newIndex = state.sections.findIndex((s) => s.id === over.id);

        const newSections = arrayMove(state.sections, oldIndex, newIndex);
        reorderSections(newSections);
      }
    },
    [state.sections, reorderSections]
  );

  return (
    <ConfigurationSection
      title="Section Display Management"
      isLoading={isLoading}
      isUpdating={updating}
      isButtonUpdate={true}
      onUpdateBtnClickedHandler={handleUpdate}
      additionalActionNode={
        <ButtonAddNew onClick={handleAddNew} disabled={updating}>
          Add new Section
        </ButtonAddNew>
      }
      contentProps={{
        className: "bg-[#f2f2f2]",
      }}
    >
      <div ref={containerRef}>
        {state.sections.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={state.sections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              {state.sections.map((section, index) => (
                <GenreItem
                  key={section.id}
                  section={section}
                  index={index}
                  error={state.errors[section.id]}
                  onRemoveGenre={handleRemoveGenre}
                  onSectionNameChange={handleSectionNameChange}
                  onSwapItem={handleSwapItem}
                  onRemoveComics={handleRemoveComics}
                  onAddComics={handleAddComics}
                  activeTab={activeTab}
                />
              ))}
            </SortableContext>
          </DndContext>
        ) : (
          <NoData />
        )}
      </div>
    </ConfigurationSection>
  );
};

  // Keep BoxOrder and Grid components unchanged
interface BoxOrderProps {
  items: IComicsDisplay[];
  swapItem: (items: IComicsDisplay[]) => void;
  onRemove: ComicsItemProps["onRemove"];
  onAdd: ComicsItemProps["onAdd"];
  genreId?: number;
}

const BoxOrder = ({ items, swapItem, onRemove, onAdd, genreId }: BoxOrderProps) => {
  const sensors = useSensors(useSensor(MouseSensor), useSensor(TouchSensor));

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;

      if (!over) return;

      if (active.id !== over?.id) {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over?.id);

        const newArr = arrayMove(items, oldIndex, newIndex);
        swapItem(newArr);
      }
    },
    [items, swapItem]
  );

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map((item) => item.id)} strategy={rectSortingStrategy}>
        <Grid columns={5}>
          {items.slice(0, 5).map((item, index) => (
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

const Grid = memo(({ children, columns }: PropsWithChildren & { columns: number }) => {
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
});

Grid.displayName = "Grid";
