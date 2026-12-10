import { api } from "./api"

export const taskApi = {
  async list({ page, limit, q, status, priority, sort, order }) {
    const params = { _page: page, _limit: limit, _sort: sort, _order: order }
    if (q) params.q = q
    if (status !== "all") params.status = status
    if (priority !== "all") params.priority = priority
    const res = await api.get("/tasks", { params })
    return { data: res.data, total: Number(res.headers["x-total-count"] ?? res.data.length) }
  },
  all: () => api.get("/tasks").then((r) => r.data),
  create: (task) => api.post("/tasks", task).then((r) => r.data),
  update: (id, task) => api.patch(`/tasks/${id}`, task).then((r) => r.data),
  remove: (id) => api.delete(`/tasks/${id}`),
}
