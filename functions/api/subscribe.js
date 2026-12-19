// Newsletter sign-up: adds the email to the Sender group "Website sign-ups",
// which starts the double opt-in automation in Sender.
// Needs the Sender token as a secret in Cloudflare Pages > Settings > Variables and Secrets,
// named SENDER_API_TOKEN or "Sender.net API Token".
// SENDER_GROUP_ID is optional; it defaults to the "Website sign-ups" group.
const API = "https://api.sender.net/v2";
const DEFAULT_GROUP = "b2E1PM";

export async function onRequestPost({ request, env }) {
  const isJSON = (request.headers.get("content-type") || "").includes("application/json");
  const reply = (ok, status, code) => isJSON
    ? new Response(JSON.stringify(ok ? { ok: true } : { ok: false, error: code }), { status: ok ? 200 : status, headers: { "content-type": "application/json", "cache-control": "no-store" } })
    : Response.redirect(new URL(ok ? "/?nl=sent" : "/?nl=error", request.url).toString(), 303);

  // Only accept sign-ups sent from this site.
  const origin = request.headers.get("origin");
  if (origin) { try { if (new URL(origin).host !== new URL(request.url).host) return reply(false, 403, "origin"); } catch (e) { return reply(false, 403, "origin"); } }

  let email = "", trap = "";
  try {
    if (isJSON) { const b = await request.json(); email = b.email; trap = b.website; }
    else { const f = await request.formData(); email = f.get("email"); trap = f.get("website"); }
  } catch (e) { return reply(false, 400, "invalid"); }

  if (trap) return reply(true); // hidden field filled in: a bot, pretend it worked
  email = String(email || "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return reply(false, 400, "invalid");

  const token = env.SENDER_API_TOKEN || env["Sender.net API Token"];
  if (!token) return reply(false, 500, "config");
  const group = env.SENDER_GROUP_ID || DEFAULT_GROUP;
  const headers = { Authorization: "Bearer " + token, "Content-Type": "application/json", Accept: "application/json" };

  try {
    let r = await fetch(API + "/subscribers", { method: "POST", headers, body: JSON.stringify({ email, groups: [group], trigger_automation: true }) });
    if (!r.ok && [400, 409, 422].includes(r.status)) {
      // Already a subscriber: add them to the sign-up group so they get the confirmation email.
      r = await fetch(API + "/subscribers/groups/" + group, { method: "POST", headers, body: JSON.stringify({ subscribers: [email], trigger_automation: true }) });
    }
    if (!r.ok) return reply(false, 502, "upstream");
    return reply(true);
  } catch (e) {
    return reply(false, 502, "upstream");
  }
}

export function onRequest() {
  return new Response("Method not allowed", { status: 405, headers: { allow: "POST" } });
}
