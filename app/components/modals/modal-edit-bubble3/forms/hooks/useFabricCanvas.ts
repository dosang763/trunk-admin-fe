import * as fabric from "fabric";
import { useEffect, useRef } from "react";

const { Canvas } = fabric;

export const useFabricCanvas = (scaleWidth: number, scaleHeight: number) => {
  const layerImageRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);

  useEffect(() => {
    if (!layerImageRef.current) return;

    const fabricEffect = new Canvas(layerImageRef.current, {
      width: scaleWidth,
      height: scaleHeight,
    });
    fabricCanvasRef.current = fabricEffect;

    return () => {
      try {
        fabricEffect.dispose();
        fabricCanvasRef.current = null;
      } catch (error) {
        console.error("Error disposing fabric canvas:", error);
      }
    };
  }, [scaleWidth, scaleHeight]);

  return { layerImageRef, fabricCanvasRef };
};
