import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { IComicsDisplay } from "../../shared/types/comics";
import { ComicsItem, ComicsItemBanner, ComicsItemProps } from "../commons/ComicItem";

interface DnDGridSortableProps<T extends IComicsDisplay = IComicsDisplay>
  extends Partial<React.BaseHTMLAttributes<HTMLDivElement>> {
  index: number;
  item: T;
  onRemove?: ComicsItemProps["onRemove"];
  onAdd?: ComicsItemProps["onAdd"];
  genreId?: number;
}

export function DnDGridSortable<T extends IComicsDisplay = IComicsDisplay>({
  item,
  onRemove,
  onAdd,
  genreId,
  ...props
}: DnDGridSortableProps<T>) {
  const sortable = useSortable({ id: item.id });
  const { attributes, listeners, isDragging, setNodeRef, transform, transition } = sortable;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        zIndex: isDragging ? 1 : 0,
        ...style,
      }}
      {...props}
    >
      <ComicsItem
        {...item}
        sortable={{ attributes, listeners }}
        onRemove={onRemove}
        onAdd={onAdd}
        genreId={genreId}
      />
    </div>
  );
}

export function DnDGridSortableBanner<T extends IComicsDisplay = IComicsDisplay>({
  item,
  onRemove,
  onAdd,
  ...props
}: DnDGridSortableProps<T>) {
  const sortable = useSortable({ id: item.id });
  const { attributes, listeners, isDragging, setNodeRef, transform, transition } = sortable;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        zIndex: isDragging ? 1 : 0,
        ...style,
      }}
      {...props}
    >
      <ComicsItemBanner
        {...item}
        sortable={{ attributes, listeners }}
        onRemove={onRemove}
        onAdd={onAdd}
      />
    </div>
  );
}
