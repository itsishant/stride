import { NextResponse, type NextRequest } from "next/server";

const GUEST_PAGES = ["/login", "/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = request.cookies.has("stride_session");
  if (GUEST_PAGES.includes(pathname)) {
    return hasSession ? NextResponse.redirect(new URL("/today", request.url)) : NextResponse.next();
  }
  if (hasSession) return NextResponse.next();
  const login = new URL("/login", request.url);
  login.searchParams.set("next", pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/login", "/register", "/welcome", "/today", "/activity", "/challenges", "/badges", "/coach", "/report", "/goals", "/settings"],
};
