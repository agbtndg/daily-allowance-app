export { auth as middleware } from "@/auth";

export const config = {
  // Run middleware on all routes except static files and the auth API itself
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
