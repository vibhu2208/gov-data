import { readdirSync, readFileSync, writeFileSync, statSync } from "fs";
import { join } from "path";

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}

const files = walk(join(process.cwd(), "src/app/admin"));
for (const file of files) {
  let c = readFileSync(file, "utf8");
  let n = c;
  // template and plain fetch API paths missing /admin
  n = n.replaceAll("`/api/jobs", "`/api/admin/jobs");
  n = n.replaceAll("`/api/review", "`/api/admin/review");
  n = n.replaceAll("`/api/dashboard", "`/api/admin/dashboard");
  n = n.replaceAll("`/api/notices", "`/api/admin/notices");
  n = n.replaceAll("`/api/sources", "`/api/admin/sources");
  n = n.replaceAll("`/api/scraper", "`/api/admin/scraper");
  n = n.replaceAll('"/api/jobs', '"/api/admin/jobs');
  n = n.replaceAll("'/api/jobs", "'/api/admin/jobs");
  n = n.replaceAll("/api/admin/admin/", "/api/admin/");
  if (n !== c) {
    writeFileSync(file, n);
    console.log("fixed", file);
  }
}
console.log("done");
