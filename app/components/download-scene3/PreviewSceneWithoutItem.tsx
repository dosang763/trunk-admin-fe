import { useAppSelector } from "@/app/hooks/common";
import classNames from "classnames";

interface PreviewSceneProps {
  color: string;
}

const PreviewSceneWithoutItem: React.FC<PreviewSceneProps> = ({ color = "#FFFFFF" }) => {
  const { listCut } = useAppSelector((state) => state.preview3);

  return (
    <div
      className="grid mb-20 mt-16 p-0 fixed top-0 left-[4000px] -z-30 bg-white"
      id="preview-scene-without-item"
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
        {listCut.map((item, index) => {
          if (!item.isPreview || !item.id) return null;

          const imageUrl =
            item.images[item.imageIndex]?.image || item.images[item.imageIndex]?.finishedImage;
          return (
            <li
              key={(item.id || 0) + index}
              style={{
                backgroundColor: color,
                borderRadius: "4px",
                cursor: "grab",
              }}
            >
              <div
                className={classNames(
                  "flex justify-center",
                  color.toUpperCase() === "#FFFFFF" ? "bg-[#FFFFFF]" : "bg-[#000000]"
                )}
                style={{
                  width: "688px",
                  height: item.images[item.imageIndex]?.imageHeight,
                }}
              >
                <div className="scene bg-white rounded-md overflow-hidden">
                  <div
                    id="panel"
                    className={classNames("relative bg-white")}
                    style={
                      {
                        // width: scaleWidth,
                        // height: heightScene,
                      }
                    }
                  >
                    <img
                      src={imageUrl}
                      alt=""
                      className="!visible"
                      style={
                        {
                          WebkitUserDrag: "none",
                          userSelect: "none",
                        } as React.CSSProperties
                      }
                    />
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default PreviewSceneWithoutItem;
