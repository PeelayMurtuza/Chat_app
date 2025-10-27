import React, { useEffect, useRef, useState } from "react";
import './App.css'

export default function App() {
  const [ws, setWs] = useState(null);
  const [connected, setConnected] = useState(false);
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const messageEndRef = useRef(null);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Connect to WebSocket server
  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080");

    socket.onopen = () => {
      console.log("Connected to server");
      setConnected(true);
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMessages((prev) => [...prev, data]);
    };

    socket.onclose = () => {
      console.log("Disconnected from server");
      setConnected(false);
    };

    setWs(socket);

    return () => socket.close();
  }, []);

  // Join room
  const handleJoin = () => {
    if (username && room) {
      ws.send(JSON.stringify({ type: "join", room }));
      setJoined(true);
    }
  };

  // Send message
  const sendMessage = () => {
    if (message.trim() && ws && joined) {
      ws.send(
        JSON.stringify({
          type: "message",
          sender: username,
          message,
        })
      );
      setMessage("");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold mb-6">💬 WebSocket Chat App </h1>

      {!connected && (
        <div className="text-red-400 mb-4">Connecting to server...</div>
      )}

      {!joined ? (
        <div className="bg-gray-800 p-6 rounded-xl shadow-xl w-96 space-y-4">
          <input
            type="text"
            placeholder="Enter your name"
            className="w-full p-3 rounded-lg bg-gray-700 focus:outline-none"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            type="text"
            placeholder="Enter room name"
            className="w-full p-3 rounded-lg bg-gray-700 focus:outline-none"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
          />
          <button
            onClick={handleJoin}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold"
          >
            Join Room
          </button>
        </div>
      ) : (
        <div className="flex flex-col w-full max-w-2xl bg-gray-800 rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gray-700 px-4 py-3 text-lg font-semibold flex justify-between">
            <span>Room: {room}</span>
            <span className="text-sm text-gray-300">User: {username}</span>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-2 h-[400px]">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg ${
                  msg.sender === username
                    ? "bg-blue-600 self-end text-right ml-auto"
                    : msg.type === "system"
                    ? "bg-gray-600 text-center text-gray-200"
                    : "bg-gray-700 text-left"
                } max-w-[75%]`}
              >
                {msg.type === "message" && (
                  <div className="text-sm text-gray-300">{msg.sender}</div>
                )}
                <div>{msg.message}</div>
              </div>
            ))}
            <div ref={messageEndRef} />
          </div>

          <div className="flex border-t border-gray-700 p-3">
            <input
              type="text"
              placeholder="Type a message..."
              className="flex-1 bg-gray-700 p-3 rounded-lg focus:outline-none"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button
              onClick={sendMessage}
              className="ml-3 px-5 bg-green-600 hover:bg-green-700 rounded-lg"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
