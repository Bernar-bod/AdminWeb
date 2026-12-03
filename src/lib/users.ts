import { http } from './http'

export type Role = 'administrador' | 'vendedor' | 'cliente'

export type User = {
  id: number
  nombre: string
  full_name: string
  email: string
  rol: Role
  telefono: string | null
  activo: boolean
  tiene_push: boolean
}

export type UserInput = {
  nombre: string
  email: string
  password: string
  rol: Role
  telefono?: string | null
}

export type UserUpdateInput = {
  nombre?: string
  telefono?: string | null
  rol?: Role
  activo?: boolean
  password?: string
}

export const ROLES: { value: Role; label: string }[] = [
  { value: 'administrador', label: 'Administrador' },
  { value: 'vendedor', label: 'Vendedor / cajero' },
  { value: 'cliente', label: 'Cliente' },
]

export function roleLabel(rol: Role): string {
  return ROLES.find((item) => item.value === rol)?.label ?? rol
}

export async function fetchUsers(params: { rol?: Role } = {}): Promise<User[]> {
  const { data } = await http.get<User[]>('/usuarios', { params })
  return data
}

export async function createUser(input: UserInput): Promise<User> {
  const { data } = await http.post<User>('/usuarios', {
    ...input,
    telefono: input.telefono?.trim() || null,
  })
  return data
}

export async function updateUser(
  id: number,
  input: UserUpdateInput,
): Promise<User> {
  const { data } = await http.patch<User>(`/usuarios/${id}`, input)
  return data
}
