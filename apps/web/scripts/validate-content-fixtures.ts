/**
 * Lightweight fixture + contract checks (no test runner in repo).
 * Run: npx tsx scripts/validate-content-fixtures.ts
 */
import {
  CONTENT_PREVIEW_FIXTURES,
  getContentPreview,
  getExpectedResultPreview,
} from "../src/data/content-previews";
import { CONTENT_PAGE_TYPES } from "../src/lib/content/page-types";
import { contentPath } from "../src/lib/jobs";
import { validateContentMetadataInput } from "../src/lib/content/validate";
import { isValidHttpUrl } from "../src/lib/content/helpers";

let failures = 0;

function assert(cond: unknown, message: string) {
  if (!cond) {
    failures += 1;
    console.error("FAIL:", message);
  } else {
    console.log("ok:", message);
  }
}

for (const category of CONTENT_PAGE_TYPES) {
  const fixture = CONTENT_PREVIEW_FIXTURES[category];
  assert(fixture, `fixture exists for ${category}`);
  const detail = getContentPreview(category);
  assert(detail.category === category, `${category} renders correct category`);
  assert(detail.preview === true, `${category} marked preview`);
  assert(
    detail.title.includes("SAMPLE") || detail.summary?.includes("SAMPLE"),
    `${category} clearly labelled sample`
  );

  const path = contentPath(category, fixture.slug);
  assert(path.includes(fixture.slug), `${category} path includes slug: ${path}`);

  for (const doc of detail.officialDocuments) {
    assert(
      isValidHttpUrl(doc.href),
      `${category} document URL valid: ${doc.href}`
    );
  }

  // Optional sections: empty arrays / nulls should be fine
  const metaCheck = validateContentMetadataInput({
    id: detail.id,
    slug: detail.slug,
    title: detail.title,
    category: detail.category,
    issuingAuthority: detail.issuingAuthority,
    summary: detail.summary,
    publicationDate: detail.publicationDate,
    lastUpdatedAt: detail.lastUpdatedAt,
    status: detail.status,
    officialSourceUrl: detail.officialSourceUrl,
    officialDocuments: detail.officialDocuments,
    content: detail.content,
  });
  assert(metaCheck.ok, `${category} metadata validates`);
}

const expected = getExpectedResultPreview();
assert(
  expected.category === "result" &&
    "resultStatus" in expected &&
    expected.resultStatus !== "declared",
  "expected result fixture is not labelled declared"
);

assert(
  !validateContentMetadataInput({
    title: "",
    slug: "x",
    category: "result",
  }).ok,
  "rejects empty title"
);

assert(
  !validateContentMetadataInput({
    title: "T",
    slug: "x",
    category: "result",
    officialSourceUrl: "not-a-url",
  }).ok,
  "rejects invalid officialSourceUrl"
);

if (failures) {
  console.error(`\n${failures} failure(s)`);
  process.exit(1);
}
console.log("\nAll content fixture checks passed.");
