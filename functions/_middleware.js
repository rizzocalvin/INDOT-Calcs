/*
 * Cloudflare Pages Function: posts a Teams message when someone opens the site.
 *
 * Cloudflare Access signs people in before a request reaches this code and passes their
 * email in the Cf-Access-Authenticated-User-Email header. On a page view, this sends
 * one message per person per day (a cookie remembers that today's message was sent).
 *
 * Setup (Cloudflare dashboard > Workers & Pages > indot-calcs > Settings > Variables and secrets):
 *   TEAMS_WEBHOOK_URL (type Secret) = the URL from a Teams workflow
 *   "Post to a channel when a webhook request is received". Without it, nothing is sent.
 * _routes.json keeps scripts, styles and data files from running through this function.
 */

const COOKIE = "idm_seen";
const TZ = "America/Indiana/Indianapolis";

export async function onRequest(context) {
  const { request, env } = context;
  const response = await context.next();

  try {
    const hook = env.TEAMS_WEBHOOK_URL;
    if (!hook || !isPageView(request, response)) return response;

    const email = userEmail(request);
    if (!email) return response;

    const today = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date()); // YYYY-MM-DD
    if (readCookie(request, COOKIE) === today) return response;

    const url = new URL(request.url);
    context.waitUntil(postToTeams(hook, email, url, request).catch(() => {}));

    const out = new Response(response.body, response);
    out.headers.append("Set-Cookie", `${COOKIE}=${today}; Path=/; Max-Age=86400; Secure; HttpOnly; SameSite=Lax`);
    return out;
  } catch (e) {
    return response; // never break the site over a notification
  }
}

function isPageView(request, response) {
  if (request.method !== "GET" || !response.ok) return false;
  const type = response.headers.get("Content-Type") || "";
  return type.includes("text/html");
}

function userEmail(request) {
  const h = request.headers.get("Cf-Access-Authenticated-User-Email");
  if (h) return h;
  // fallback: the email claim in the Access token (read only for the message, not trusted for access)
  const jwt = request.headers.get("Cf-Access-Jwt-Assertion") || readCookie(request, "CF_Authorization");
  if (!jwt) return null;
  try {
    const part = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(part)).email || null;
  } catch (e) {
    return null;
  }
}

function readCookie(request, name) {
  const all = request.headers.get("Cookie") || "";
  for (const c of all.split(";")) {
    const i = c.indexOf("=");
    if (i > 0 && c.slice(0, i).trim() === name) return c.slice(i + 1).trim();
  }
  return null;
}

function postToTeams(hook, email, url, request) {
  const when = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, dateStyle: "medium", timeStyle: "short"
  }).format(new Date());
  const where = [request.cf && request.cf.city, request.cf && request.cf.region].filter(Boolean).join(", ");
  const facts = [
    { title: "Who", value: email },
    { title: "Page", value: url.pathname },
    { title: "When", value: when + " (Indiana)" }
  ];
  if (where) facts.push({ title: "From", value: where });
  if (url.hostname !== "indot-calcs.pages.dev") facts.push({ title: "Address", value: url.hostname });

  const card = {
    type: "message",
    attachments: [{
      contentType: "application/vnd.microsoft.card.adaptive",
      content: {
        $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
        type: "AdaptiveCard",
        version: "1.4",
        body: [
          { type: "TextBlock", text: "INDOT IDM calculators opened", weight: "Bolder", size: "Medium" },
          { type: "FactSet", facts: facts }
        ]
      }
    }]
  };
  return fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(card) });
}
