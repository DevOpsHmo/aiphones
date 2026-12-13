import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "./lib/supabase/env";

function supabaseConnectSources(supabaseUrl: string) {
  try {
    const host = new URL(supabaseUrl).host;
    if (!host.endsWith(".supabase.co")) {
      return "";
    }
    return ` https://${host} wss://${host}`;
  } catch {
    return "";
  }
}

function contentSecurityPolicy(supabaseUrl: string) {
  const scripts = process.env.NODE_ENV === "development"
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'";
  return [
    "default-src 'self'",
    scripts,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self'${supabaseConnectSources(supabaseUrl)}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests"
  ].join("; ");
}

function withSecurity(response: NextResponse, policy: string) {
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload"
  );
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
  );
  response.headers.set("X-DNS-Prefetch-Control", "off");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Cross-Origin-Resource-Policy", "same-origin");
}

export async function proxy(request: NextRequest) {
  const { url, key, configured } = getSupabasePublicEnv();
  const policy = contentSecurityPolicy(url);
  const pathname = request.nextUrl.pathname;
  const isPublic =
    pathname === "/" ||
    pathname === "/api/hire" ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/llms.txt" ||
    pathname === "/ai-catalog.json" ||
    pathname === "/icon" ||
    pathname === "/apple-icon" ||
    pathname.startsWith("/auth");

  if (!configured || isPublic) {
    const response = NextResponse.next();
    withSecurity(response, policy);
    return response;
  }

  let response = NextResponse.next({
    request
  });

  try {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({
            request
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });

          Object.entries(headers).forEach(([keyName, headerValue]) => {
            response.headers.set(keyName, headerValue);
          });
        }
      }
    });

    const { data } = await supabase.auth.getClaims();
    const user = data?.claims;

    if (!user && !pathname.startsWith("/login")) {
      const redirect = NextResponse.redirect(new URL("/login", request.url));
      withSecurity(redirect, policy);
      return redirect;
    }

    if (user && pathname === "/login") {
      const redirect = NextResponse.redirect(new URL("/dashboard", request.url));
      withSecurity(redirect, policy);
      return redirect;
    }
  } catch {
    withSecurity(response, policy);
    return response;
  }

  withSecurity(response, policy);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|robots.txt|sitemap.xml|llms.txt|ai-catalog.json|.*\\.(?:svg|png|jpg|jpeg|gif|webp|webmanifest)$).*)"
  ]
};
