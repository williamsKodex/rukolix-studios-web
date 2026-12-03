import { NextResponse } from "next/server";

const TOKEN_COOKIE = "rukolix_distributor_token";
const PUBLIC_STUDIO_PATHS = [
  "/studio/login",
  "/studio/register",
  "/studio/forgot-password",
  "/studio/reset-password",
];

export function proxy(request) {
  const { pathname } = request.nextUrl;

  const isPublicStudioPath = PUBLIC_STUDIO_PATHS.some((p) =>
    pathname.startsWith(p),
  );
  if (!pathname.startsWith("/studio") || isPublicStudioPath) {
    return NextResponse.next();
  }

  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    const loginUrl = new URL("/studio/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/studio/:path*"],
};
