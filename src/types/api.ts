/**
 * Standard MERN (MongoDB + Express + React + Node.js) API & document contracts.
 */

export interface BaseEntity {
  /** Application-level stable string identifier */
  id: string;
  /** Optional MongoDB ObjectId string parity field */
  _id?: string;
  /** ISO 8601 creation timestamp */
  createdAt: string;
  /** ISO 8601 last-update timestamp */
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiErrorPayload {
  status: number;
  code: string;
  message: string;
  details?: unknown;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}
