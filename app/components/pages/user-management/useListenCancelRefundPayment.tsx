
import { useContext, useEffect } from "react";
import { SocketContext } from "@/app/socket/SocketContext";

export interface IResponsePayment {
  userId: number;
}

export const useListenCancelRefundPayment = (
  onMergedReceived: (data: IResponsePayment) => void
) => {
  const socket = useContext(SocketContext);

  useEffect(() => {
    if (!socket) return;

    const handler = (data: any) => {
      if (data) {
        onMergedReceived(data);
      }
    };

    socket.on("paymentCancelled", handler);
    socket.on("paymentRefunded", handler);

    return () => {
      socket.off("paymentCancelled", handler);
      socket.off("paymentRefunded", handler);
    };
  }, [socket]);
};
