import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { validateSession } from "../../lib/db";
import Studio from "./Studio";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export default async function PrintPage() {
  const value = (await cookies()).get("lekhan")?.value;
  let session;
  try {
    session = await validateSession(value);
  } catch {
    return (
      <main className="wrap">
        Session check unavailable. <a href="/">Return to Lekhan</a>
      </main>
    );
  }
  if (!session) redirect("/");
  return <Studio expires={session.expires.getTime()} />;
}
