import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/jwt";

const PUBLIC_PATHS = ["/login", "/register"];

// Controllo ottimistico: l'autorizzazione vera avviene nel DAL (src/lib/dal.ts)
export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isPublic = PUBLIC_PATHS.includes(pathname);
  const session = await decrypt(req.cookies.get("session")?.value);

  if (!isPublic && !session)
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  if (isPublic && session)
    return NextResponse.redirect(new URL("/", req.nextUrl));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.(?:png|jpg|svg|ico)$).*)"],
};
