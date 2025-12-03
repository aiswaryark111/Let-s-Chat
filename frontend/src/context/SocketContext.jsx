import { createContext, useContext, useEffect, useState } from "react";
import io from "socket.io-client";
import { useAuth } from "./AuthContext";

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const newSocket = io(import.meta.env.VITE_SOCKET_URL);
      setSocket(newSocket);

      newSocket.emit("setup", user);

      newSocket.on("connected", () => {
        console.log("Connected to socket");
      });

      newSocket.on("userOnline", (userId) => {
        setOnlineUsers((prev) => [...prev, userId]);
      });

      newSocket.on("userOffline", (userId) => {
        setOnlineUsers((prev) => prev.filter((id) => id !== userId));
      });

      return () => newSocket.close();
    }
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};
