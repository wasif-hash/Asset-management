import { Request, Response } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { sendSuccess } from '../../core/utils/apiResponse';
import { AppError } from '../../core/utils/apiError';
import { Employee } from './Employee.model';
import { paginate } from '../../core/services/pagination.service';
import { generateSequentialId } from '../../core/services/id.service';

export const listEmployees = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, sort, search } = req.query as Record<string, string>;
  const { items, meta } = await paginate(Employee, {
    page,
    limit,
    sort,
    search,
    searchFields: ['name', 'email', 'designation'],
  });
  sendSuccess(res, items, 'Employees retrieved', 200, meta);
});

export const getEmployee = asyncHandler(async (req: Request, res: Response) => {
  const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false });
  if (!employee) throw new AppError('Employee not found', 404);
  sendSuccess(res, employee, 'Employee retrieved');
});

export const createEmployee = asyncHandler(async (req: Request, res: Response) => {
  const employeeId = await generateSequentialId('employee', 'EMP');
  const employee = await Employee.create({ ...req.body, employeeId, createdBy: req.user!.id });
  sendSuccess(res, employee, 'Employee created', 201);
});

export const updateEmployee = asyncHandler(async (req: Request, res: Response) => {
  const employee = await Employee.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { ...req.body, updatedBy: req.user!.id },
    { new: true, runValidators: true }
  );
  if (!employee) throw new AppError('Employee not found', 404);
  sendSuccess(res, employee, 'Employee updated');
});

export const deleteEmployee = asyncHandler(async (req: Request, res: Response) => {
  const employee = await Employee.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, updatedBy: req.user!.id },
    { new: true }
  );
  if (!employee) throw new AppError('Employee not found', 404);
  sendSuccess(res, null, 'Employee deleted');
});
