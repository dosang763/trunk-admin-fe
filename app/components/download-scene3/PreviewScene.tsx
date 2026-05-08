import { Characters2 } from "@/app/API/AIChapterService2.type";
import { SceneConstant } from "@/app/constants/scene";
import { useAppSelector } from "@/app/hooks/common";
import classNames from "classnames";
import dynamic from "next/dynamic";
import { BubbleDetail } from "../modals/modal-edit-bubble3/Bubbles3";

const Scene = dynamic(() => import("../modals/modal-edit-bubble3/Scene3"), { ssr: false });

interface PreviewSceneProps {
  useCharacter: Characters2[];
  color: string;
}

const PreviewScene: React.FC<PreviewSceneProps> = ({ useCharacter, color = "#FFFFFF" }) => {
  const { listCut } = useAppSelector((state) => state.preview3);

  return (
    <>
      <div
        className="grid mb-20 mt-16 p-0 fixed top-0 left-[4000px] -z-30 bg-white"
        id="preview-scene"
      >
        <ul
          style={{
            listStyle: "none",
          }}
          className={classNames(
            "flex flex-col gap-48 py-48",
            color.toUpperCase() === "#FFFFFF" ? "bg-[#FFFFFF]" : "bg-[#000000]"
          )}
        >
          {listCut.map((item) => {
            // const originalIndex = images.length - 1 - sortedIndex;
            // const isSelected = originalIndex === currentIndex;

            const getBubblesList = () => {
              if (item.images.length === 0) return [];

              return (item.images[item.imageIndex]?.bubbles || [])?.map((coor, idx) => {
                const i: BubbleDetail = {
                  characterUuid: coor.characterUuid || "",
                  character:
                    useCharacter?.find((c) => c.uuid === coor.characterUuid)?.character || "",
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
            };

            const bubblesList = getBubblesList();
            const effects = item.images[item.imageIndex]?.effects || [];
            const texts = item.images[item.imageIndex]?.texts || [];

            const listItem = [...effects, ...texts].sort((a, b) => a.zIndex - b.zIndex);

            if (!item.isPreview || !item.id) return null;

            return (
              <li
                key={item.id!}
                style={{
                  backgroundColor: color,
                  borderRadius: "4px",
                  cursor: "grab",
                }}
              >
                <div
                  className="flex bg-white"
                  style={{
                    width: "688px",
                    height: item.images[item.imageIndex]?.imageHeight,
                  }}
                >
                  <Scene
                    className={"border-none"}
                    isOpen={true}
                    bubbles={bubblesList}
                    listItem={listItem}
                    // scale={1 / 2}
                    // onClick={() => setCurrentIndex(originalIndex)}
                    width={SceneConstant.originalWidth}
                    height={item.images[item.imageIndex]?.imageHeight}
                    item={item}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
};

export default PreviewScene;
