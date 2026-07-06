import { Model, FilterQuery } from 'mongoose';
import { PAGINATION_DEFAULTS } from '../config/constants';

interface PaginateOptions {
  page?: string | number;
  limit?: string | number;
  sort?: string;
  search?: string;
  searchFields?: string[];
  extraFilter?: FilterQuery<unknown>;
}

export async function paginate<T>(model: Model<T>, options: PaginateOptions) {
  const page = Math.max(Number(options.page) || PAGINATION_DEFAULTS.PAGE, 1);
  const limit = Math.min(
    Math.max(Number(options.limit) || PAGINATION_DEFAULTS.LIMIT, 1),
    PAGINATION_DEFAULTS.MAX_LIMIT
  );

  const filter: FilterQuery<unknown> = { isDeleted: false, ...(options.extraFilter ?? {}) };

  if (options.search && options.searchFields?.length) {
    filter.$or = options.searchFields.map((field) => ({
      [field]: { $regex: options.search, $options: 'i' },
    }));
  }

  const sort = options.sort ? options.sort.split(',').join(' ') : '-createdAt';

  const [items, total] = await Promise.all([
    model
      .find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    model.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}
