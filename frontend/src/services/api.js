import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:9119",
});

export default api;