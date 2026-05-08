import { Comical } from "comicaljs";
import html2canvas from "html2canvas-pro";
import { useRef } from "react";
import { BubbleDetail } from "../../Bubbles3";

export const useBubbleManagement = (
  bubbles: BubbleDetail[],
  parentRef: React.RefObject<HTMLDivElement>
) => {
  const bubblesRef = useRef<BubbleDetail[]>([]);
  bubblesRef.current = bubbles;

  const updateParent = () => {
    if (parentRef.current) {
      Comical.update(parentRef.current);
    } else {
      throw new Error("Parent ref not found");
    }
  };

  const exportBubbleAsImage = async () => {
    if (!parentRef.current) return;

    const images = parentRef.current.querySelectorAll("img");
    images.forEach((img) => (img.style.display = "none"));

    const canvas = await html2canvas(parentRef.current as any, {
      backgroundColor: null,
      scale: 1,
    });

    const img = canvas.toDataURL("image/png", 1.0);
    images.forEach((img) => (img.style.display = ""));

    return img;
  };

  return { bubblesRef, updateParent, exportBubbleAsImage };
};
