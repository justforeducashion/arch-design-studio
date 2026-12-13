import { readFile } from "node:fs/promises";

const endpoint = "https://api.indexnow.org/indexnow";
const host = "archdesignstudio.works";
const key = "9772cd9ed2794071813e26f480e13a93";
const keyLocation = `https://${host}/${key}.txt`;
const allowedPaths = new Set(["/", "/contact"]);
const usage = `Usage: npm run indexnow:submit -- <url> [url ...]

Submits only explicitly supplied URLs that are on the current indexable-page allowlist:
  https://${host}/
  https://${host}/contact

To validate and print the payload without making a network request, run:
  npm run indexnow:dry-run -- <url> [url ...]`;

function validateUrl(value) {
  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error(`Invalid URL: ${value}`);
  }

  if (
    url.protocol !== "https:" ||
    url.hostname !== host ||
    url.port ||
    url.username ||
    url.password
  ) {
    throw new Error(`URL must use the production host https://${host}: ${value}`);
  }

  if (url.search || url.hash) {
    throw new Error(`Query strings and fragments are not accepted: ${value}`);
  }

  if (/^\/api(?:\/|$)/i.test(url.pathname)) {
    throw new Error(`API URLs cannot be submitted: ${value}`);
  }

  if (/^\/(?:archdesignstudio|admin|private|sample)(?:\/|$)/i.test(url.pathname)) {
    throw new Error(`Private, admin, or sample URLs cannot be submitted: ${value}`);
  }

  if (url.pathname === "/projects") {
    throw new Error(`The Projects page is currently noindex and cannot be submitted: ${value}`);
  }

  if (!allowedPaths.has(url.pathname)) {
    throw new Error(`URL is not on the current public, indexable-page allowlist: ${value}`);
  }

  return url.href;
}

function printResponse(response, responseBody) {
  const details = responseBody ? ` Response: ${responseBody}` : "";

  switch (response.status) {
    case 200:
      console.log(`IndexNow accepted the submitted URLs.${details}`);
      return true;
    case 202:
      console.log(`IndexNow accepted the URLs; key validation is pending.${details}`);
      return true;
    case 400:
      console.error(`IndexNow rejected the request format (400).${details}`);
      return false;
    case 403:
      console.error(`IndexNow could not verify the key file (403). Check ${keyLocation}.${details}`);
      return false;
    case 422:
      console.error(`IndexNow rejected the host, URLs, or key format (422).${details}`);
      return false;
    case 429: {
      const retryAfter = response.headers.get("retry-after");
      const retryMessage = retryAfter ? ` Retry-After: ${retryAfter}.` : "";
      console.error(`IndexNow rate-limited the request (429). Do not retry immediately.${retryMessage}${details}`);
      return false;
    }
    default:
      console.error(`IndexNow returned unexpected HTTP ${response.status}.${details}`);
      return false;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const isHelp = args.includes("--help") || args.includes("-h");
  if (isHelp) {
    console.log(usage);
    return;
  }

  const isDryRun = args.includes("--dry-run");
  const urlArgs = args.filter((arg) => arg !== "--dry-run");
  if (urlArgs.length === 0) {
    throw new Error(`Provide at least one changed URL.\n\n${usage}`);
  }
  if (urlArgs.length > 10_000) {
    throw new Error("IndexNow allows at most 10,000 URLs per request.");
  }
  if (typeof fetch !== "function") {
    throw new Error("This script requires a Node.js version with native fetch support (Node.js 18 or later).");
  }

  const urls = [...new Set(urlArgs.map(validateUrl))];
  const keyFile = await readFile(new URL(`../public/${key}.txt`, import.meta.url), "utf8");
  if (keyFile.trim() !== key) {
    throw new Error(`The key verification file must contain only the IndexNow key: public/${key}.txt`);
  }

  const payload = { host, key, keyLocation, urlList: urls };
  if (isDryRun) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const responseBody = await response.text();

  if (!printResponse(response, responseBody)) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
