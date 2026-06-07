import type { RequestHandler } from "express";
import { parseUserFilter } from "../users/users.filters";
import { getFacets } from "./facets.service";

// Facets depend ONLY on the active filters (text + nationality + hobby), not on
// sort or pagination — so we parse just the filter and ignore the rest.
export const getFacetsHandler: RequestHandler = (req, res) => {
  res.json(getFacets(parseUserFilter(req.query)));
};
