interface FieldValidationError {
  field: string

  message: string
}

interface ErrorResponse {
  message?: string

  status?: number

  error?: string

  fieldErrors?: FieldValidationError[]
}

interface LoginResponse {
  token: string
}

interface MessageResponse {
  message: string
}

export interface UserProfileResponse {
  firstName: string
  lastName: string
  email: string
  role: "ROLE_USER" | "ROLE_ADMINISTRATOR"
}

export interface AnnualBudgetResponse {
  id: number
  fiscalYear: number
  amount: string | number
  sourceReference: string
  notes: string | null
  status: "DRAFT" | "APPROVED"
  createdByEmail: string
  createdAt: string
  approvedByEmail: string | null
  approvedAt: string | null
}

export interface AnnualBudgetRequest {
  fiscalYear: number
  amount: number
  sourceReference: string
  notes: string
}

export interface ContractResponse {
  id: number
  contractName: string
  totalAmount: string | number
  remainingAmount: string | number
  durationYears: number
  year: number
  startDate: string
  endDate: string
}

export interface InvoiceResponse {
  id: number
  amount: string | number
  date: string
  contractId: number
  contractName: string
}

export interface ContractRequest {
  contractName: string
  totalAmount: number
  durationYears: number
  year: number
  startDate: string
  endDate: string
}

export interface PagedResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
}

export interface InvoiceRequest {
  amount: number
  date: string
  contractId: number
}

interface RegistrationRequest {
  firstName: string

  lastName: string

  email: string

  password: string
}

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080"

export class ApiError extends Error {
  fieldErrors: FieldValidationError[]

  constructor(message: string, fieldErrors: FieldValidationError[] = []) {
    super(message)

    this.name = "ApiError"

    this.fieldErrors = fieldErrors
  }
}

const request = async <T,>(
  path: string,

  options: RequestInit,
): Promise<T> => {
  let response: Response

  try {
    const token = localStorage.getItem("budget-api-token")
    const isPublicAuthRequest =
      path === "/api/auth/login" ||
      path === "/api/auth/register" ||
      path === "/api/auth/forgot-password" ||
      path === "/api/auth/reset-password"

    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && !isPublicAuthRequest
          ? { Authorization: `Bearer ${token}` }
          : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new ApiError(
      "Серверот не е достапен. Проверете ја мрежната конекција и обидете се повторно.",
    )
  }

  if (!response.ok) {
    if (response.status === 401 && path !== "/api/auth/login") {
      localStorage.removeItem("budget-api-token")
      throw new ApiError("Најавете се за да продолжите.")
    }
    if (response.status === 403) {
      throw new ApiError("Немате дозвола за оваа операција.")
    }

    let errorResponse: ErrorResponse = {}

    try {
      errorResponse = ((await response.json()) as ErrorResponse)
    } catch {
      throw new ApiError("Настана неочекувана грешка. Обидете се повторно.")
    }

    const fieldMessage = errorResponse.fieldErrors

      ?.map((error) => error.message)

      .filter(Boolean)

      .join(" ")

    const message =
      fieldMessage ||
      errorResponse.message ||
      (path === "/api/auth/login" && response.status === 401
        ? "Е-поштата или лозинката не се точни."
        : "Барањето не може да се заврши.")

    throw new ApiError(message, errorResponse.fieldErrors)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export const loginUser = (email: string, password: string) =>
  request<LoginResponse>("/api/auth/login", {
    body: JSON.stringify({ email, password }),

    method: "POST",
  })

export const registerUser = (payload: RegistrationRequest) =>
  request("/api/auth/register", {
    body: JSON.stringify(payload),

    method: "POST",
  })

export const requestPasswordReset = (email: string) =>
  request<MessageResponse>("/api/auth/forgot-password", {
    body: JSON.stringify({ email }),
    method: "POST",
  })

export const resetPassword = (
  token: string,
  password: string,
  confirmPassword: string,
) =>
  request<MessageResponse>("/api/auth/reset-password", {
    body: JSON.stringify({ token, password, confirmPassword }),
    method: "POST",
  })

export const getCurrentUser = () =>
  request<UserProfileResponse>("/api/auth/me", {
    method: "GET",
  })

export const getAnnualBudgets = () =>
  request<AnnualBudgetResponse[]>("/api/budgets", {
    method: "GET",
  })

export const createAnnualBudget = (payload: AnnualBudgetRequest) =>
  request<AnnualBudgetResponse>("/api/budgets", {
    body: JSON.stringify(payload),
    method: "POST",
  })

export const approveAnnualBudget = (id: number) =>
  request<AnnualBudgetResponse>(`/api/budgets/${id}/approve`, {
    method: "POST",
  })

export const getAllContracts = () =>
  request<ContractResponse[]>("/api/contracts", {
    method: "GET",
  })

export const createContract = (payload: ContractRequest) =>
  request<ContractResponse>("/api/contracts", {
    body: JSON.stringify(payload),
    method: "POST",
  })

export const updateContract = (id: number, payload: ContractRequest) =>
  request<ContractResponse>(`/api/contracts/${id}`, {
    body: JSON.stringify(payload),
    method: "PUT",
  })

export const deleteContract = (id: number) =>
  request<void>(`/api/contracts/${id}`, {
    method: "DELETE",
  })

export const getContractsPage = (
  page: number,
  size: number,
  search = "",
) =>
  request<PagedResponse<ContractResponse>>(
    `/api/contracts/paged?page=${page}&size=${size}&search=${encodeURIComponent(search)}`,
    { method: "GET" },
  )

export const getAllInvoices = () =>
  request<InvoiceResponse[]>("/api/invoices", {
    method: "GET",
  })

export const getInvoicesPage = (
  page: number,
  size: number,
  search = "",
) =>
  request<PagedResponse<InvoiceResponse>>(
    `/api/invoices/paged?page=${page}&size=${size}&search=${encodeURIComponent(search)}`,
    { method: "GET" },
  )

export const createInvoice = (payload: InvoiceRequest) =>
  request<InvoiceResponse>("/api/invoices", {
    body: JSON.stringify(payload),
    method: "POST",
  })

export const updateInvoice = (id: number, payload: InvoiceRequest) =>
  request<InvoiceResponse>(`/api/invoices/${id}`, {
    body: JSON.stringify(payload),
    method: "PUT",
  })

export const deleteInvoice = (id: number) =>
  request<void>(`/api/invoices/${id}`, {
    method: "DELETE",
  })
