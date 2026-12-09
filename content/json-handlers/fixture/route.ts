export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const requestId = request.headers.get("x-bench-id") ?? "";
  if (!/^\d{8}$/.test(requestId)) return new Response("invalid request id", { status: 400 });
  const seed = Number(requestId);
  let total = 0;
  for (let i = 0; i < 32; i++) total += (seed + 7 * i) % 41;
  return Response.json({ requestId, total }, {
    headers: { "cache-control": "private, no-store", "x-bench-runtime": "node" },
  });
}
