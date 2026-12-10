import axios from "axios"

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000",
  timeout: 8000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("tf_token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export function getErrorMessage(error) {
  if (error?.response?.data?.message) return error.response.data.message
  if (error?.code === "ECONNABORTED") return "The server took too long to respond. Try again."
  if (error?.message === "Network Error") return "Can't reach the API. Make sure the server is running on port 4000."
  if (error?.response) return `Request failed with status ${error.response.status}.`
  return error?.message || "Something went wrong."
}
