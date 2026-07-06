export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  meta: ApiMeta | null;
}

export interface ListParams {
  page?: number;
  limit?: number;
  sort?: string;
  search?: string;
}
