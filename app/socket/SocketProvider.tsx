import { useRef, useEffect, PropsWithChildren, useState } from "react";
import { SocketContext } from "./SocketContext";
import socketInit from "../API/socket";
import { Socket } from "socket.io-client";

export const SocketProvider = ({ children }: PropsWithChildren) => {
  const socketRef = useRef<Socket | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Delay to ensure localStorage is available (e.g. during SSR hydration)
    const initSocket = () => {
      const token = localStorage.getItem("accessToken");
      if (!token || socketRef.current) return;

      const socketInstance = socketInit(token);
      if (socketInstance) {
        socketRef.current = socketInstance;
        setReady(true);
      }
    };

    // Optional: Wrap in requestAnimationFrame to ensure browser is ready
    requestAnimationFrame(initSocket);

    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, []);

  return (
    <SocketContext.Provider value={socketRef.current || undefined}>
      {children}
    </SocketContext.Provider>
  );
};
