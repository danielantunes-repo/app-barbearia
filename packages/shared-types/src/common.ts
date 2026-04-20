export interface PaginationRequest {
  cursor?: string;
  limit?: number;
  search?: string;
}

export interface PaginationResponse<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
  total?: number;
}

export interface ErrorResponse {
  code: string;
  message: string;
  status: number;
  details?: Record<string, unknown>;
}
