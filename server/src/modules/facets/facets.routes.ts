import { Router } from "express";
import { getFacetsHandler } from "./facets.controller";

export const facetsRouter = Router();

// GET /api/facets  — top-20 hobbies & nationalities for the active filters
facetsRouter.get("/", getFacetsHandler);
