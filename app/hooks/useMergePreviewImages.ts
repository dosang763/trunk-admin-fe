import { useContext, useEffect } from "react";
import { SocketContext } from "../socket/SocketContext";

export interface MergeImages {
  chapterId: number;
  images: string[];
}

export const useMergePreviewImagesBySocket = (
  targetChapterId: number,
  onMergedReceived: (data: MergeImages) => void
) => {
  const socket = useContext(SocketContext);

  useEffect(() => {
    if (!socket) return;

    const handler = (data: MergeImages) => {
      if (data.chapterId === targetChapterId) {
        console.log("Merged images received ----", data);
        onMergedReceived(data);
      }
    };

    socket.on("mergePreviewImages", handler);

    return () => {
      socket.off("mergePreviewImages", handler);
    };
  }, [socket, targetChapterId, onMergedReceived]);
};
