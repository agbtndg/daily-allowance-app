export { auth as proxy } from "@/auth";

export const config = {
  // Run on all routes except static files and the auth API itself
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
