import { useEffect, useState } from "react";
import api from "./services/api.js";

function App() {
  const [message, setMessage] = useState("Connecting...");

  useEffect(() => {
    api
      .get("/")
      .then((res) => setMessage(res.data))
      .catch(() => setMessage("Backend not reachable"));
  }, []);

  return (
    <div>
      <h1>Smart University Clearance System</h1>
      <p>Backend says: {message}</p>
    </div>
  );
}

export default App;