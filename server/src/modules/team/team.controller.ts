import { Request, Response } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { sendSuccess } from '../../core/utils/apiResponse';
import { AppError } from '../../core/utils/apiError';
import { Team } from './Team.model';
import { paginate } from '../../core/services/pagination.service';

export const listTeams = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, sort, search } = req.query as Record<string, string>;
  const { items, meta } = await paginate(Team, {
    page,
    limit,
    sort,
    search,
    searchFields: ['name', 'description'],
  });
  sendSuccess(res, items, 'Teams retrieved', 200, meta);
});

export const getTeam = asyncHandler(async (req: Request, res: Response) => {
  const team = await Team.findOne({ _id: req.params.id, isDeleted: false });
  if (!team) throw new AppError('Team not found', 404);
  sendSuccess(res, team, 'Team retrieved');
});

export const createTeam = asyncHandler(async (req: Request, res: Response) => {
  const team = await Team.create({ ...req.body, createdBy: req.user!.id });
  sendSuccess(res, team, 'Team created', 201);
});

export const updateTeam = asyncHandler(async (req: Request, res: Response) => {
  const team = await Team.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { ...req.body, updatedBy: req.user!.id },
    { new: true, runValidators: true }
  );
  if (!team) throw new AppError('Team not found', 404);
  sendSuccess(res, team, 'Team updated');
});

export const deleteTeam = asyncHandler(async (req: Request, res: Response) => {
  const team = await Team.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, updatedBy: req.user!.id },
    { new: true }
  );
  if (!team) throw new AppError('Team not found', 404);
  sendSuccess(res, null, 'Team deleted');
});
