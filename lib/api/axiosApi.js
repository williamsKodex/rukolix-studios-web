// import axios from "axios";

// const LIVE_URL = "https://auth.rukolix.net/api/";
// const LOCAL_URL = "http://127.0.0.1:8000/api/";
// export const GlobalURL = "https://auth.rukolix.net";
// export const api = axios.create({
//   baseURL: LIVE_URL,
//   headers: {
//     Accept: "application/json",
//     "ngrok-skip-browser-warning": "true",
//   },
// });

// // Attach Bearer token automatically
// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem("auth_token");
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// export const Me = async () => {
//   try {
//     const token = localStorage.getItem("auth_token");
//     if (!token) throw new Error("No token found");

//     const response = await api.get("user", {
//       headers: {
//         Accept: "application/json",

//         Authorization: `Bearer ${token}`,
//       },
//     });

//     return response.data;
//   } catch (error) {
//     console.log("Fetch Error: ", error?.response?.data || error.message);
//   }
// };

// export async function logout(token, deviceId) {
//   await api.post(
//     `logout`,
//     { device_id: deviceId },
//     {
//       headers: { Authorization: `Bearer ${token}` },
//     },
//   );
// }

import axios from "axios";

export const GlobalURL = process.env.NEXT_PUBLIC_GLOBAL_URL;

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://auth.rukolix.net/api";
const DEV_URL = process.env.NEXT_PUBLIC_DEV_URL;
const baseURL = API_BASE_URL;

if (!API_BASE_URL || !GlobalURL) {
  throw new Error(
    "Missing required env vars: NEXT_PUBLIC_API_URL / NEXT_PUBLIC_GLOBAL_URL. Check your .env.local file.",
  );
}

// 127.0.0.1:8000/api/

export const api = axios.create({
  //   baseURL: baseURL,
  baseURL: "http://127.0.0.1:8000/api/",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Attach Bearer token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
