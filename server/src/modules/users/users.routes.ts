import { Router } from "express";
import { getUsers } from "./users.controller";

export const usersRouter = Router();

// GET /api/users  — search, filters, sort, pagination
usersRouter.get("/", getUsers);
