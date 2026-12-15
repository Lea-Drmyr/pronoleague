import { describe, expect, it } from "vitest";
import request from "supertest";

import { app } from "../../src/app.js";
import type { Match } from "../../src/types/match.js";

describe("PronoLeague API", () => {
  describe("GET /health", () => {
    it("returns HTTP 200 and exactly { status: 'ok' }", async () => {
      const response = await request(app).get("/health");

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ status: "ok" });
    });
  });

  describe("GET /matches", () => {
    it("returns HTTP 200 and at least 3 matches", async () => {
      const response = await request(app).get("/matches");

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThanOrEqual(3);
    });

    it("returns matches with all required fields", async () => {
      const response = await request(app).get("/matches");

      const matches = response.body as Match[];

      for (const match of matches) {
        expect(match).toHaveProperty("id");
        expect(match).toHaveProperty("homeTeam");
        expect(match).toHaveProperty("awayTeam");
        expect(match).toHaveProperty("kickoffAt");

        expect(typeof match.id).toBe("string");
        expect(typeof match.homeTeam).toBe("string");
        expect(typeof match.awayTeam).toBe("string");
        expect(typeof match.kickoffAt).toBe("string");

        expect(match.id.length).toBeGreaterThan(0);
        expect(match.homeTeam.length).toBeGreaterThan(0);
        expect(match.awayTeam.length).toBeGreaterThan(0);
      }
    });

    it("returns valid ISO-8601 UTC kickoff dates ending with Z", async () => {
      const response = await request(app).get("/matches");

      const matches = response.body as Match[];

      const isoUtcRegex =
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

      for (const match of matches) {
        expect(match.kickoffAt).toMatch(isoUtcRegex);

        const date = new Date(match.kickoffAt);

        expect(Number.isNaN(date.getTime())).toBe(false);

        expect(date.toISOString().startsWith(match.kickoffAt.slice(0, 19))).toBe(true);      }
    });
  });
});