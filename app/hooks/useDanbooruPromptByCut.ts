import { useContext, useEffect } from "react";
import { SocketContext } from "../socket/SocketContext";

export const useDanbooruPromptByCut = (
  targetCutId: number,
  onPromptReceived: (des: { cutId: number; typePrompt: string; prompt: string }) => void
) => {
  const socket = useContext(SocketContext);

  useEffect(() => {
    if (!socket) return;

    const handler = (data: any) => {
      if (data.cutId === targetCutId) {
        console.log("danbooruPrompt-----", data);
        onPromptReceived(data);
      }
    };

    socket.on("generatePromptByDescription", handler);

    return () => {
      socket.off("generatePromptByDescription", handler);
    };
  }, [socket, targetCutId, onPromptReceived]);
};
