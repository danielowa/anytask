export { AuthRequest } from '../middleware/auth';

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface TaskFilters {
  status?: string;
  category?: string;
  type?: string;
  search?: string;
  minBudget?: number;
  maxBudget?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
