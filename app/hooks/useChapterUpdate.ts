import { useContext, useEffect } from "react";
import { SocketContext } from "../socket/SocketContext";

export const useChapterUpdate = (
  targetChapterId: number,
  onUpdate: (chapterId: number) => void,
  onError?: (error: Error) => void
) => {
  const socket = useContext(SocketContext);

  useEffect(() => {
    if (!socket) return;

    socket.emit("clientReady");

    const handler = (data: { chapterId: number }, callback?: (response: string) => void) => {
      try {
        callback && callback("received");
        if (data.chapterId === targetChapterId) {
          console.log("🔄 Chapter updated via socket:", data.chapterId);
          onUpdate(data.chapterId);
        }
      } catch (error) {
        callback && callback("error");
        console.error("Error handling chapter update:", error);
        if (onError) {
          onError(error instanceof Error ? error : new Error(String(error)));
        }
      }
    };

    const errorHandler = (error: Error) => {
      console.error("Socket connection error:", error);
      if (onError) {
        onError(error);
      }
    };

    socket.on("updateChapter", handler);
    socket.on("error", errorHandler);

    return () => {
      socket.off("updateChapter", handler);
      socket.off("error", errorHandler);
    };
  }, [socket, onUpdate, targetChapterId, onError]);
};
