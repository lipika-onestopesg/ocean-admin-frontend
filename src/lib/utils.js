import axios from "axios";
import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { jwtDecode } from "jwt-decode";
import config from '../config';
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}



const refreshToken = async () => {
  try {
    const user = JSON.parse(localStorage.getItem("userInfo"));
    const res = await axios.post(`${config.apiBaseUrl}/auth/refresh`, { token: user.refreshToken });
    localStorage.setItem("userInfo", JSON.stringify({
      ...user,
      accessToken: res.data.accessToken,
      refreshToken: res.data.refreshToken,
    }));
    return res.data;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const axiosToken = axios.create({
  baseURL: config.apiBaseUrl,
});

// axiosToken.interceptors.request.use(
//   async (config) => {
//     let currentDate = new Date();
//     const user = JSON.parse(localStorage.getItem("userInfo"));
//     const decodedToken = jwtDecode(user.accessToken);
//     if (decodedToken.exp * 1000 < currentDate.getTime()) {
//       const data = await refreshToken();
//       config.headers["authorization"] = "Bearer " + data.accessToken;
//     }
//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );

axiosToken.interceptors.request.use(
  async (config) => {
    let currentDate = new Date();
    const user = JSON.parse(localStorage.getItem("userInfo"));

    if (user && user.accessToken) {
      const decodedToken = jwtDecode(user.accessToken);
      if (decodedToken.exp * 1000 < currentDate.getTime()) {
        const data = await refreshToken();
        config.headers["authorization"] = "Bearer " + data.accessToken;
      } else {
        config.headers["authorization"] = "Bearer " + user.accessToken;
      }
    }

    if (user && user.username) {
      config.headers["x-username"] = user.username; // Adding as a header
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);