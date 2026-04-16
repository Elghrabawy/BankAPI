import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { PaginatedResponse } from '../interfaces';
import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT } from '../constant';

export class PaginationHelper {
  static applyPagination<T extends ObjectLiteral>(
    query: SelectQueryBuilder<T>,
    page: number = 1,
    limit: number = 20,
  ): SelectQueryBuilder<T> {
    const pageNumber = page && page > 0 ? page : 1;
    const pageSize = limit && limit > 0 ? Math.min(limit, 100) : 20;

    return query.skip((pageNumber - 1) * pageSize).take(pageSize);
  }

  static async paginate<T extends ObjectLiteral>(
    query: SelectQueryBuilder<T>,
    page: number = DEFAULT_PAGE,
    limit: number = DEFAULT_LIMIT,
  ): Promise<PaginatedResponse<T>> {
    const pageNumber = page && page > 0 ? page : DEFAULT_PAGE;
    const pageSize =
      limit && limit > 0 ? Math.min(limit, MAX_LIMIT) : DEFAULT_LIMIT;

    const [data, total] = await query
      .skip((pageNumber - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return this.createPaginatedResponse(data, total, pageNumber, pageSize);
  }

  static createPaginatedResponse<T>(
    data: T[],
    total: number,
    page: number = DEFAULT_PAGE,
    limit: number = DEFAULT_LIMIT,
  ): PaginatedResponse<T> {
    const pageNumber = page && page > 0 ? page : 1;
    const pageSize =
      limit && limit > 0 ? Math.min(limit, MAX_LIMIT) : DEFAULT_LIMIT;
    const totalPages = Math.ceil(total / pageSize);

    return {
      data,
      meta: {
        page: pageNumber,
        limit: pageSize,
        total,
        totalPages,
        hasNextPage: pageNumber < totalPages,
        hasPreviousPage: pageNumber > 1,
      },
    };
  }
}
