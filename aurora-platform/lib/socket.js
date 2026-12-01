import { io } from "socket.io-client";

let socket = null;

export const connectSocket = async () => {
  console.log(connectSocket);
  if (socket?.connected) {
    return socket;
  }

  if (socket) {
    socket.disconnect();
    socket = null;
  }

  const response = await fetch("/api/auth/socket-token", {
    method: "POST",
    credentials: "include",
  });
  const responseData = await response.json().catch(() => ({}));
  console.log("Socket token response:", {
    status: response.status,
    data: responseData,
  });

  if (!response.ok) {
    throw new Error(
      responseData.message || `Socket token request failed: ${response.status}`,
    );
  }

  const { token } = await responseData
  if (!token) {
    throw new Error("Socket token is missing from the response");
  }

  socket = io(process.env.NEXT_PUBLIC_SOCKET_URL, {
    transports: ["websocket"],
    auth: { token },
    reconnection: true,
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
