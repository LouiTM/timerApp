import axios from 'axios'
import type { WorkoutMenu, WorkoutMenuInput } from '../types'

const api = axios.create({ baseURL: '/api' })

export const menuApi = {
  getAll: () => api.get<WorkoutMenu[]>('/menus').then(r => r.data),
  getById: (id: number) => api.get<WorkoutMenu>(`/menus/${id}`).then(r => r.data),
  create: (data: WorkoutMenuInput) => api.post<WorkoutMenu>('/menus', data).then(r => r.data),
  update: (id: number, data: WorkoutMenuInput) => api.put<WorkoutMenu>(`/menus/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/menus/${id}`),
}
