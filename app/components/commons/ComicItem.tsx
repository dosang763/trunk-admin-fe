import { DraggableAttributes } from "@dnd-kit/core";
import { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities";
import { IComicsDisplay } from "../../shared/types/comics";
import CloseIcon from "../icons/CloseIcon";

const sizesCard = {
  l: {
    h: "318px",
    w: "636px",
  },
  m: {
    h: "195px",
    w: "114px",
  },
};

export interface ComicsItemProps extends IComicsDisplay {
  sortable: {
    attributes: DraggableAttributes;
    listeners: SyntheticListenerMap | undefined;
  };
  onAdd?: (item: IComicsDisplay) => void;
  onRemove?: (item: IComicsDisplay) => void;
  genreId?: number;
}

export const ComicsItem = ({ onRemove, onAdd, sortable, genreId, ...item }: ComicsItemProps) => {
  const { attributes, listeners } = sortable;
  const {
    content: { isAdult, imageMobile, imagePc, title, description, mainBanner } = {
      imageMobile: "",
      imagePc: "",
      title: "",
      description: "",
      mainBanner: "",
    },
    itemNew,
  } = item;

  if (itemNew)
    return (
      <div className="relative bg-white rounded-[10px] overflow-hidden w-[228px] h-[415px] flex items-center justify-center shadow-md">
        <div
          className={"h-icon-sm w-icon-sm"}
          onClick={() => {
            onAdd?.(item);
          }}
        >
          <CloseIcon
            className={`fill-icon rounded-[20px] shadow-md ${
              (genreId && genreId > 0 && "cursor-pointer") || "cursor-auto"
            }`}
            style={{
              transform: "scale(3) rotate(45deg)",
            }}
          />
        </div>
      </div>
    );
  const urlImage = item.isAdult
    ? mainBanner || item.mainBannerNonAdult || item.imagePcNonAdult || item.imageMobileNonAdult
    : mainBanner ||
      item.mainBannerNonAdult ||
      item.imagePc ||
      item.imageMobile ||
      item.imagePcNonAdult ||
      item.imageMobileNonAdult ||
      item.imageMobile;

  const urlImageDefault = item.isAdult ? item.imagePc || "" : item.imagePcNonAdult || "";

  const urlImageNew = item?.content?.isAdult
    ? item?.content?.imagePc || ""
    : item?.content?.imagePcNonAdult || "";

  return (
    <div className="relative bg-white rounded-[10px] overflow-hidden shadow-md" {...attributes}>
      {/* Cover */}
      <img src={urlImage} alt={title} className={"w-[636px] h-[318px]"} {...listeners} />
      {/* Icon close */}
      {onRemove && (
        <div
          className="absolute self-end h-icon-sm w-icon-sm top-2 right-2 cursor-pointer"
          onClick={() => {
            onRemove?.(item);
          }}
        >
          <CloseIcon className="fill-icon rounded-[20px] shadow-md" />
        </div>
      )}
      {/* Info */}
      <div className="p-[15px] flex flex-col gap-[5px] self-stretch relative w-full" {...listeners}>
        <p className="font-semibold leading-[21px] text-base text-black/90 h-[22px] line-clamp-1 text-ellipsis !inline-block">
          {title || item.title}
        </p>
        <div className="flex justify-between items-start self-stretch relative w-full bg-transparent">
          <div className="flex gap-2.5 items-start relative bg-transparent h-[34px] truncate">
            <small className={"font-medium leading-[18px] text-sm text-black/60 truncate"}>
              {description || item.description}
            </small>
          </div>
          {/* {dataStatistic && (
            <div className="rounded-[10px] px-2.5 flex gap-2.5 justify-center items-center relative h-[18px] bg-black/[0.06]">
              <small className="font-medium leading-[11px] text-[11px] text-black/50">
                {dataStatistic.count}
              </small>
            </div>
          )} */}
        </div>
      </div>
    </div>
  );
};

export const ComicsItemBanner = ({ onRemove, sortable, ...item }: ComicsItemProps) => {
  const { attributes, listeners } = sortable;
  const {
    content: { imagePc, imageMobile, title, mainBanner } = {
      mainBanner: "",
      imagePc: "",
      imageMobile: "",
      title: "",
    },
    genre,
  } = item;

  const urlImage = item?.content?.isAdult ? mainBanner : item?.content?.mainBannerNonAdult;

  const size = sizesCard["l"];
  return (
    <div
      className={`overflow-hidden rounded-[10px] flex flex-col gap-0 items-start relative w-[${size.w}] bg-black`}
      {...attributes}
    >
      {/* Cover */}
      <img src={urlImage} alt={title} className={"w-[636px] h-[318px]"} {...listeners} />
      {/* Overlay */}
      {/* <div
        className={`absolute w-[${size.w}] h-[${size.h}] from-[#ffffff00] to-[#000000e6]  bg-gradient-to-b`}
        {...listeners}
      ></div> */}
      {/* Icon close */}
      <div
        className="absolute self-end h-icon-sm w-icon-sm  top-[17px] right-[9px] cursor-pointer"
        onClick={() => {
          onRemove?.(item);
        }}
      >
        <CloseIcon className="fill-icon" />
      </div>
      {/* Title */}
      {/* <div className="absolute bottom-0 flex justify-center w-full">
        <div className="pt-0 pb-[30px] flex flex-col gap-2.5 justify-end items-start self-stretch w-[330px] bg-transparent">
          <div className="flex flex-col gap-[7px] justify-end items-start self-stretch relative w-full bg-transparent">
            <h1 className="pl-3 font-semibold leading-[23px] text-[21px] text-white line-clamp-2 text-ellipsis">
              {title}
            </h1>
            <div className="px-3 flex justify-between items-center self-stretch relative w-full bg-transparent">
              <div className="flex gap-2.5 items-start relative bg-transparent">
                <p className="font-medium text-[14px] leading-[21px] text-base text-white/70">
                  {name}
                </p>
              </div>
              <div className="rounded-[10px] px-2.5 flex gap-2.5 justify-center items-center relative h-[18px] bg-black/70">
                <small className="font-medium leading-[10px] text-[10px] text-white/70">{0}</small>
              </div>
            </div>
          </div>
        </div>
      </div> */}
    </div>
  );
};
