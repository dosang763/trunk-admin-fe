import { SocketContext } from "@/app/socket/SocketContext";
import { useContext, useEffect } from "react";

export const useSynthenticUpdate = (
  syntheticDataId: number,
  onUpdate: (syntheticDataId: number) => void,
  onError?: (error: Error) => void
) => {
  const socket = useContext(SocketContext);

  useEffect(() => {
    if (!socket) return;

    socket.emit("clientReady");

    const handler = (data: { syntheticDataId: number }, callback?: (response: string) => void) => {
      try {
        callback && callback("received");
        if (data.syntheticDataId === syntheticDataId) {
          console.log("🔄 Chapter updated via socket:", data.syntheticDataId);
          onUpdate(data.syntheticDataId);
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

    socket.on("updateSyntheticData", handler);
    socket.on("error", errorHandler);

    return () => {
      socket.off("updateSyntheticData", handler);
      socket.off("error", errorHandler);
    };
  }, [socket, onUpdate, syntheticDataId, onError]);
};
