import { Router } from "express";
import type { Match } from "../types/match.js";

export const matchesRouter = Router();

const matches: Match[] = [
  {
    id: "match-1",
    homeTeam: "Paris Saint-Germain",
    awayTeam: "Olympique de Marseille",
    kickoffAt: "2027-01-15T20:00:00Z",
  },
  {
    id: "match-2",
    homeTeam: "Olympique Lyonnais",
    awayTeam: "AS Monaco",
    kickoffAt: "2027-01-16T18:00:00Z",
  },
  {
    id: "match-3",
    homeTeam: "LOSC Lille",
    awayTeam: "Stade Rennais",
    kickoffAt: "2027-01-17T21:00:00Z",
  },
];

matchesRouter.get("/matches", (_req, res) => {
  res.status(200).json(matches);
});