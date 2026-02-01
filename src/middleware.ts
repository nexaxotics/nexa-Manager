
import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
    // updateSession refreshes the token and returns the user
    const { supabaseResponse, user } = await updateSession(request);

    const isLoginPage = request.nextUrl.pathname === "/admin/login";
    const isAdminPath = request.nextUrl.pathname.startsWith("/admin");

    // Protect Admin Dashboard: Redirect to login if accessing /admin/* and not logged in
    if (isAdminPath && !isLoginPage && !user) {
        return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    // Prevent logged in users from seeing login page: Redirect to /admin if already logged in
    if (isLoginPage && user) {
        return NextResponse.redirect(new URL("/admin", request.url));
    }

    return supabaseResponse;
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - images/assets (static files)
         */
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
