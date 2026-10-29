import { readdirSync, readFileSync, writeFileSync, statSync } from "fs";
import { join } from "path";

const roots = [
  "src/app/api/admin",
  "src/app/admin",
  "src/lib/admin",
  "src/components/admin",
];

const pairs = [
  ["@/lib/auth", "@/lib/admin/auth"],
  ["@/lib/validation", "@/lib/admin/validation"],
  ["@/lib/jobs", "@/lib/admin/jobs"],
  ["@/lib/redis", "@/lib/admin/redis"],
  ["@/lib/publish", "@/lib/admin/publish"],
  ["@/lib/revalidate", "@/lib/admin/revalidate"],
  ['"/api/auth/', '"/api/admin/auth/'],
  ["'/api/auth/", "'/api/admin/auth/"],
  ['"/api/jobs', '"/api/admin/jobs'],
  ["'/api/jobs", "'/api/admin/jobs"],
  ['"/api/review', '"/api/admin/review'],
  ["'/api/review", "'/api/admin/review"],
  ['"/api/dashboard', '"/api/admin/dashboard'],
  ["'/api/dashboard", "'/api/admin/dashboard"],
  ['"/api/notices', '"/api/admin/notices'],
  ["'/api/notices", "'/api/admin/notices"],
  ['"/api/sources', '"/api/admin/sources'],
  ["'/api/sources", "'/api/admin/sources"],
  ['"/api/scraper', '"/api/admin/scraper'],
  ["'/api/scraper", "'/api/admin/scraper"],
  ['href="/jobs/', 'href="/admin/jobs/'],
  ["href='/jobs/", "href='/admin/jobs/"],
  ['router.push("/jobs")', 'router.push("/admin/jobs")'],
  ['router.push("/dashboard")', 'router.push("/admin/dashboard")'],
  ['new URL("/login"', 'new URL("/admin/login"'],
  ["href={`/jobs/${", "href={`/admin/jobs/${"],
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}

for (const root of roots) {
  const abs = join(process.cwd(), root);
  let files;
  try {
    files = walk(abs);
  } catch {
    continue;
  }
  for (const file of files) {
    let c = readFileSync(file, "utf8");
    let n = c;
    for (const [a, b] of pairs) n = n.split(a).join(b);
    // Avoid double-prefixing admin paths
    n = n.split("/api/admin/admin/").join("/api/admin/");
    n = n.split("/admin/admin/").join("/admin/");
    n = n.split("@/lib/admin/admin/").join("@/lib/admin/");
    if (n !== c) {
      writeFileSync(file, n);
      console.log("updated", file);
    }
  }
}
console.log("done");
