import { useState } from "react";
import JoinPage from "./components/JoinPage";
import WhiteboardPage from "./components/WhiteboardPage";

export default function App() {
  const [joined, setJoined] = useState(false);
  const [roomId, setRoomId] = useState("");
  const [userName, setUserName] = useState("");

   const handleJoin = (room: string, name: string, _role: "teacher" | "student") => {
    setRoomId(room);
    setUserName(name);
    setJoined(true);
  };

  if (!joined) {
    return <JoinPage onJoin={handleJoin} />;
  }

   return <WhiteboardPage roomId={roomId} userName={userName} />;
}
