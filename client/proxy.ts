import { NextResponse, type NextRequest } from "next/server";
import { needsRefresh, refreshSession } from "@/features/auth/session";

export async function proxy(request: NextRequest) {
    return needsRefresh(request) ? refreshSession(request) : NextResponse.next();
}

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg|webp|gif)$).*)"],
};