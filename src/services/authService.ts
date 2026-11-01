import api from "../api/api"
import type { Customer } from "../models/Customers"

export type RegisterCustomerRequest = Customer
export type LoginCustomerRequest = {
  firstName: string
  password: string
}

export const registerCustomer = async (
  customer: RegisterCustomerRequest
): Promise<Customer> => {
  const response = await api.post<Customer>("/customer", customer)
  return response.data
}

export const loginCustomer = async (
  payload: LoginCustomerRequest
): Promise<Customer> => {
  const response = await api.post<Customer>("/customer/login", payload)
  return response.data
}

/** Check whether a clientId already exists in the system. Returns true if taken. */
export const checkClientIdExists = async (
  clientId: string
): Promise<boolean> => {
  try {
    const response = await api.get<Customer[]>(`/customer/by-client-id/${encodeURIComponent(clientId)}`)
    return response.data !== null && response.data !== undefined
  } catch {
    // If endpoint doesn't exist, fall back to fetching all customers
    try {
      const response = await api.get<Customer[]>("/customer")
      return response.data.some(
        (c) => c.clientId === clientId
      )
    } catch {
      return false // Allow registration if we can't verify
    }
  }
}

