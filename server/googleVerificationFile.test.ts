import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import express from "express";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Google Search Console HTML-file verification for vacatravel.xyz.
// The file must be published at the site root with its exact name and content.
// Removing or editing it would cause Google to drop ownership verification.
const FILE_NAME = "google9de4b0157a70222c.html";
const EXPECTED_CONTENT = "google-site-verification: google9de4b0157a70222c.html";
const publicFile = path.resolve(import.meta.dirname, "..", "client", "public", FILE_NAME);

describe("Google Search Console verification file", () => {
  it("ships the exact verification file in the Vite public directory", () => {
    expect(existsSync(publicFile)).toBe(true);
    const text = readFileSync(publicFile, "utf8");
    expect(text.trim()).toBe(EXPECTED_CONTENT);
  });

  let server: Server;
  let baseUrl: string;
  let tempDir: string;

  beforeAll(async () => {
    // Mirror the production build: client/public/* is copied into dist/public,
    // and the Express server serves that directory before its SPA fallback.
    tempDir = mkdtempSync(path.join(os.tmpdir(), "gsc-verify-"));
    const distPublic = path.join(tempDir, "public");
    cpSync(path.resolve(import.meta.dirname, "..", "client", "public"), distPublic, { recursive: true });
    writeFileSync(path.join(distPublic, "index.html"), "<!doctype html><title>Home</title>");

    const app = express();
    app.use(express.static(distPublic));
    app.use("*", (_req, res) => {
      res.sendFile(path.join(distPublic, "index.html"));
    });
    server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => server.close(err => (err ? reject(err) : resolve())));
    rmSync(tempDir, { recursive: true, force: true });
  });

  it("serves the verification file at /" + FILE_NAME + " before the SPA fallback", async () => {
    const response = await fetch(`${baseUrl}/${FILE_NAME}`);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toMatch(/text\/html/);
    expect((await response.text()).trim()).toBe(EXPECTED_CONTENT);
  });
});
