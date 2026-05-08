import dynamic from "next/dynamic";
import { useMemo } from "react";
import { Characters2 } from "../../API/AIChapterService2.type";
import { useAppSelector } from "../../hooks/common";
import { BubbleDetail } from "../modals/modal-edit-bubble3/Bubbles3";

const SceneDown = dynamic(() => import("../modals/modal-edit-bubble3/SceneDown"), { ssr: false });

interface SceneOnly3Props {
  useCharacter: Characters2[];
}

const SceneOnly3: React.FC<SceneOnly3Props> = ({}) => {
  const { cut } = useAppSelector((state) => state.preview3);

  const bubblesList = useMemo(() => {
    if (!cut?.images) return [];
    if (cut?.images.length === 0) return [];

    return (cut?.images[cut?.imageIndex]?.bubbles || [])?.map((coor, idx) => {
      const i: BubbleDetail = {
        characterUuid: coor.characterUuid || "",
        content: coor.content || "",
        x: coor.coordinate.bubble[0],
        y: coor.coordinate.bubble[1],
        tail: {
          tipX: coor.coordinate.head[0],
          tipY: coor.coordinate.head[1],
          midpointX: coor.coordinate.mid[0],
          midpointY: coor.coordinate.mid[1],
        },
        bubbleType: coor.bubbleType,
        fontFamily: coor.fontFamily,
        fontSize: coor.fontSize,
        index: idx,
        bubbleWidth: coor.bubbleWidth,
        bubbleHeight: coor.bubbleHeight,
        fontWeight: coor.fontWeight,
        fontStyle: coor.fontStyle,
        bubbleBackgroundColor: coor.bubbleBackgroundColor,
        bubbleBorderColor: coor.bubbleBorderColor,
        bubbleFontColor: coor.bubbleFontColor,
      };
      return i;
    }) as BubbleDetail[];
  }, [cut?.imageIndex, cut?.images]);

  const listItem = useMemo(() => {
    if (cut?.images.length === 0) return [];

    const effects = cut?.images[cut?.imageIndex]?.effects || [];
    const texts = cut?.images[cut?.imageIndex]?.texts || [];

    const group = [...effects, ...texts].map((item, idx) =>
      item?.zIndex === undefined ? { ...item, zIndex: idx } : item
    );

    return group.sort((a, b) => a.zIndex - b.zIndex);
  }, [cut?.imageIndex, cut?.images]);

  return (
    <div className="grid mb-20 mt-16 p-0 fixed top-0 left-[4000px] -z-30">
      {cut && (
        <SceneDown
          classScene="download-scene-only border-none"
          isOpen={true}
          bubbles={bubblesList}
          listItem={listItem}
          // item={frame as Cut}
          height={cut?.images[cut?.imageIndex]?.imageHeight}
          imageUrl={cut?.images[cut?.imageIndex]?.image}
          imageWidth={cut?.images[cut?.imageIndex]?.imageWidth}
          imageHeight={cut?.images[cut?.imageIndex]?.imageHeight}
          imageFinishedUrl={cut?.images[cut?.imageIndex]?.finishedImage}
          // bubblesRef={bubblesRef}
        />
      )}
    </div>
  );
};

export default SceneOnly3;
