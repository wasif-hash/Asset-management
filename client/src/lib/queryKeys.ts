export const teamKeys = {
  all: ['teams'] as const,
  list: (params?: unknown) => ['teams', 'list', params] as const,
  detail: (id: string) => ['teams', 'detail', id] as const,
};

export const vendorKeys = {
  all: ['vendors'] as const,
  list: (params?: unknown) => ['vendors', 'list', params] as const,
  detail: (id: string) => ['vendors', 'detail', id] as const,
};

export const categoryKeys = {
  all: ['categories'] as const,
  list: (params?: unknown) => ['categories', 'list', params] as const,
  detail: (id: string) => ['categories', 'detail', id] as const,
};

export const assetKeys = {
  all: ['assets'] as const,
  list: (params?: unknown) => ['assets', 'list', params] as const,
  detail: (id: string) => ['assets', 'detail', id] as const,
};

export const dashboardKeys = {
  summary: ['dashboard', 'summary'] as const,
};

export const employeeKeys = {
  all: ['employees'] as const,
  list: (params?: unknown) => ['employees', 'list', params] as const,
  detail: (id: string) => ['employees', 'detail', id] as const,
};

export const requestKeys = {
  all: ['requests'] as const,
  list: (params?: unknown) => ['requests', 'list', params] as const,
  detail: (id: string) => ['requests', 'detail', id] as const,
};

export const assignmentKeys = {
  all: ['assignments'] as const,
  list: (params?: unknown) => ['assignments', 'list', params] as const,
  history: (assetId: string) => ['assignments', 'history', assetId] as const,
};

export const transferKeys = {
  all: ['transfers'] as const,
  list: (params?: unknown) => ['transfers', 'list', params] as const,
  history: (assetId: string) => ['transfers', 'history', assetId] as const,
};

export const maintenanceKeys = {
  all: ['maintenance'] as const,
  list: (params?: unknown) => ['maintenance', 'list', params] as const,
  history: (assetId: string) => ['maintenance', 'history', assetId] as const,
};
