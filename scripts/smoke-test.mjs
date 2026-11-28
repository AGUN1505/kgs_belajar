const BASE_URL = (
  process.env.SMOKE_BASE_URL || "http://127.0.0.1:3060"
).replace(/\/$/, "");

const CORE_HTML_ROUTES = [
  "/",
  "/login",
  "/register",
  "/dashboard",
  "/worlds",
  "/worlds/html-village",
  "/lessons/html-struktur-dokumen",
  "/play/quest-html-struktur-dokumen",
  "/achievements",
  "/profile",
  "/admin",
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function runChecks() {
  const checks = [];

  // 1. Health endpoint
  const healthRes = await fetch(`${BASE_URL}/api/v1/health`);
  const healthCache = (healthRes.headers.get("cache-control") || "").toLowerCase();
  const healthJson = await healthRes.json();
  assert(healthRes.status === 200, `/api/v1/health status=${healthRes.status}`);
  assert(
    healthCache.includes("no-store"),
    `/api/v1/health missing Cache-Control no-store (got '${healthCache}')`,
  );
  assert(
    healthJson?.ok === true &&
      healthJson?.data?.status === "healthy" &&
      healthJson?.data?.database === "connected" &&
      typeof healthJson?.data?.publishedWorlds === "number" &&
      healthJson.data.publishedWorlds >= 2,
    `/api/v1/health payload invalid: ${JSON.stringify(healthJson)}`,
  );
  checks.push({ name: "health_check", status: healthRes.status, ok: true });

  // 2. Security headers on root document
  const homeRes = await fetch(`${BASE_URL}/`);
  assert(homeRes.status === 200, `GET / status=${homeRes.status}`);
  const xcto = homeRes.headers.get("x-content-type-options");
  const xfo = homeRes.headers.get("x-frame-options");
  const rp = homeRes.headers.get("referrer-policy");
  const pp = homeRes.headers.get("permissions-policy") || "";
  const xdns = homeRes.headers.get("x-dns-prefetch-control");
  assert(xcto === "nosniff", `Missing nosniff header: ${xcto}`);
  assert(xfo === "DENY", `Missing DENY frame header: ${xfo}`);
  assert(rp === "strict-origin-when-cross-origin", `Unexpected Referrer-Policy: ${rp}`);
  assert(pp.includes("camera=()"), `Missing Permissions-Policy camera=(): ${pp}`);
  assert(xdns === "off", `Unexpected X-DNS-Prefetch-Control: ${xdns}`);
  checks.push({ name: "security_headers", status: homeRes.status, ok: true });

  // 3. Core HTML routes render 200 with lang="id"
  for (const routePath of CORE_HTML_ROUTES) {
    const res = await fetch(`${BASE_URL}${routePath}`);
    const body = await res.text();
    assert(res.status === 200, `Route ${routePath} returned ${res.status}`);
    assert(
      body.includes('<html lang="id"'),
      `Route ${routePath} missing <html lang="id">`,
    );
    checks.push({ name: `page:${routePath}`, status: res.status, ok: true });
  }

  // 4. Public worlds API
  const worldsRes = await fetch(`${BASE_URL}/api/v1/worlds`);
  const worldsJson = await worldsRes.json();
  assert(worldsRes.status === 200, `/api/v1/worlds status=${worldsRes.status}`);
  assert(
    worldsJson?.ok === true &&
      Array.isArray(worldsJson?.data?.worlds) &&
      worldsJson.data.worlds.length >= 5,
    `/api/v1/worlds unexpected count: ${JSON.stringify(worldsJson?.data?.worlds?.length)}`,
  );
  checks.push({
    name: "api_worlds",
    status: worldsRes.status,
    count: worldsJson.data.worlds.length,
    ok: true,
  });

  // 5. Guest session discovery (/auth/me -> 200 authenticated: false)
  const meRes = await fetch(`${BASE_URL}/api/v1/auth/me`);
  const meCache = (meRes.headers.get("cache-control") || "").toLowerCase();
  const meJson = await meRes.json();
  assert(meRes.status === 200, `/api/v1/auth/me status=${meRes.status}`);
  assert(
    meCache.includes("no-store"),
    `/api/v1/auth/me missing Cache-Control no-store (got '${meCache}')`,
  );
  assert(
    meJson?.ok === true && meJson?.data?.authenticated === false,
    `Unexpected /auth/me payload: ${JSON.stringify(meJson)}`,
  );
  checks.push({ name: "auth_me_guest", status: meRes.status, ok: true });

  // 6. Auth boundary (/profile -> 401 UNAUTHORIZED)
  const profileRes = await fetch(`${BASE_URL}/api/v1/profile`);
  const profileCache = (profileRes.headers.get("cache-control") || "").toLowerCase();
  const profileJson = await profileRes.json();
  assert(profileRes.status === 401, `/api/v1/profile status=${profileRes.status}`);
  assert(
    profileCache.includes("no-store"),
    `/api/v1/profile missing Cache-Control no-store (got '${profileCache}')`,
  );
  assert(
    profileJson?.error?.code === "UNAUTHORIZED",
    `Unexpected /api/v1/profile error: ${JSON.stringify(profileJson)}`,
  );
  checks.push({ name: "profile_unauthenticated", status: profileRes.status, ok: true });

  // 7. RBAC Admin closed by default (/admin/worlds -> 401)
  const adminRes = await fetch(`${BASE_URL}/api/v1/admin/worlds`);
  const adminCache = (adminRes.headers.get("cache-control") || "").toLowerCase();
  const adminJson = await adminRes.json();
  assert(adminRes.status === 401, `/api/v1/admin/worlds status=${adminRes.status}`);
  assert(
    adminCache.includes("no-store"),
    `/api/v1/admin/worlds missing Cache-Control no-store (got '${adminCache}')`,
  );
  assert(adminJson?.error?.code === "UNAUTHORIZED", `Unexpected /admin/worlds error: ${JSON.stringify(adminJson)}`);
  checks.push({ name: "admin_rbac_closed", status: adminRes.status, ok: true });

  // 8. Unknown route 404
  const notFoundRes = await fetch(`${BASE_URL}/halaman-tidak-ada-smoke-check`);
  assert(notFoundRes.status === 404, `404 check returned ${notFoundRes.status}`);
  checks.push({ name: "not_found_route", status: notFoundRes.status, ok: true });

  console.log(
    JSON.stringify(
      {
        ok: true,
        baseUrl: BASE_URL,
        passedCount: checks.length,
        checks,
      },
      null,
      2,
    ),
  );
}

runChecks().catch((err) => {
  console.error(`[smoke] Gagal: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
