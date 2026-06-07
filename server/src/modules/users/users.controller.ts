import type { RequestHandler } from "express";
import { clampInt, firstString, oneOf } from "../../lib/query";
import { parseUserFilter } from "./users.filters";
import { listUsers } from "./users.service";
import { SORT_FIELDS, type ListUsersParams } from "./users.types";

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 30;

export const getUsers: RequestHandler = (req, res) => {
  const params: ListUsersParams = {
    ...parseUserFilter(req.query),
    sort: oneOf(req.query.sort, SORT_FIELDS, "last_name"),
    order: firstString(req.query.order) === "desc" ? "desc" : "asc",
    page: clampInt(req.query.page, 1, 1, 1_000_000),
    limit: clampInt(req.query.limit, DEFAULT_LIMIT, 1, MAX_LIMIT),
  };

  res.json(listUsers(params));
};
