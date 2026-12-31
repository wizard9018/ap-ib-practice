// Called once a day by Vercel Cron (vercel.json): the free Supabase plan pauses a project that sees no requests for about a week.
export const dynamic = "force-dynamic";

export async function GET() {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim();
  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL!.trim()}/rest/v1/ap_practice?select=id&limit=1`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store" });
  return Response.json({ ok: res.ok }, { status: res.ok ? 200 : 502 });
}
