export interface Employee {
  _id: string;
  employeeId: string;
  name: string;
  email?: string;
  phone?: string;
  designation?: string;
  team?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeInput {
  name: string;
  email?: string;
  phone?: string;
  designation?: string;
  team?: string;
}
