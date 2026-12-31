import { COOKIE_NAME, ONE_YEAR_MS, OAUTH_STATE_COOKIE, decodeOAuthState } from "@shared/const";
import { parse as parseCookieHeader } from "cookie";
import { randomUUID } from "node:crypto";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk, type ProviderLoginProvider } from "./sdk";

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

const PROVIDER_MAP: Record<string, ProviderLoginProvider> = {
  github: "WEBDEV_LOGIN_PROVIDER_GITHUB",
  google: "WEBDEV_LOGIN_PROVIDER_GOOGLE",
  microsoft: "WEBDEV_LOGIN_PROVIDER_MICROSOFT",
};

const LOCAL_HOST_PATTERN = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
const PUBLIC_HOST_PATTERN = /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(:\d+)?$/;

function firstHeaderValue(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const first = raw?.split(",")[0]?.trim().toLowerCase();
  return first || undefined;
}

/**
 * Browser-visible origin: `X-Original-Host` on published sites,
 * `X-Forwarded-Host` in Cloud Preview, `Host` for direct local requests.
 */
export function getBrowserOrigin(req: Request): string | null {
  const originalHost = firstHeaderValue(req.headers["x-original-host"]);
  const host = (
    originalHost ??
    firstHeaderValue(req.headers["x-forwarded-host"]) ??
    req.hostname ??
    ""
  ).replace(/:443$/, "");
  if (!host) return null;

  const proto = (
    firstHeaderValue(req.headers["x-forwarded-proto"]) ??
    (originalHost ? "https" : req.protocol)
  ).toLowerCase();

  if (LOCAL_HOST_PATTERN.test(host)) {
    return proto === "https" || proto === "http" ? `${proto}://${host}` : null;
  }
  if (!PUBLIC_HOST_PATTERN.test(host)) return null;
  if (proto !== "https") return null;
  return `${proto}://${host}`;
}

function encodeState(redirectUri: string, nonce: string): string {
  return Buffer.from(JSON.stringify({ redirectUri, nonce }), "utf8").toString("base64");
}

function clearStateCookie(res: Response) {
  res.clearCookie(OAUTH_STATE_COOKIE, { path: "/", secure: true, sameSite: "none" });
}

export function registerOAuthRoutes(app: Express) {
  // Start a Google / Microsoft / GitHub sign-in. Binds a one-time nonce to this
  // browser, then redirects to the provider's own sign-in page.
  app.get("/api/oauth/provider/:provider", async (req: Request, res: Response) => {
    const provider = PROVIDER_MAP[String(req.params.provider).toLowerCase()];
    if (!provider) {
      res.status(404).json({ error: "unknown login provider" });
      return;
    }

    const origin = getBrowserOrigin(req);
    if (!origin) {
      res.redirect(302, "/?signin_error=server_error");
      return;
    }

    const redirectUri = `${origin}/api/oauth/callback`;
    const nonce = randomUUID();
    res.cookie(OAUTH_STATE_COOKIE, nonce, {
      httpOnly: true,
      path: "/",
      sameSite: "none",
      secure: origin.startsWith("https://"),
      maxAge: 10 * 60 * 1000,
    });

    try {
      const redirectUrl = await sdk.startProviderLogin(
        provider,
        redirectUri,
        encodeState(redirectUri, nonce)
      );
      res.redirect(302, redirectUrl);
    } catch (error) {
      console.error("[OAuth] Provider login start failed", String(error));
      clearStateCookie(res);
      res.redirect(302, "/?signin_error=server_error");
    }
  });

  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    // The provider (or the platform) reported a refusal or failure.
    const providerError = getQueryParam(req, "error");
    if (providerError) {
      clearStateCookie(res);
      const code = providerError === "access_denied" ? "access_denied" : "server_error";
      res.redirect(302, `/?signin_error=${code}`);
      return;
    }

    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");

    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    // CSRF guard: the nonce in `state` must match the one-time cookie that
    // startLogin set in the browser that began this login. An attacker can
    // forge `state`, but cannot plant this cookie in the victim's browser.
    const { nonce } = decodeOAuthState(state);
    const expectedNonce = parseCookieHeader(req.headers.cookie ?? "")[OAUTH_STATE_COOKIE];
    if (!nonce || nonce !== expectedNonce) {
      res.status(403).json({ error: "invalid oauth state" });
      return;
    }
    clearStateCookie(res);

    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);

      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }

      await db.upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: new Date(),
      });

      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", String(error));
      res.redirect(302, "/?signin_error=server_error");
    }
  });
}
