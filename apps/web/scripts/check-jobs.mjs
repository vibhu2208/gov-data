import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();
const counts = await p.job.groupBy({
  by: ["status", "pageType"],
  _count: true,
});
console.log("counts", counts);
const rows = await p.job.findMany({
  select: {
    slug: true,
    title: true,
    status: true,
    pageType: true,
    officialUrl: true,
  },
  orderBy: { updatedAt: "desc" },
  take: 25,
});
console.log(JSON.stringify(rows, null, 2));
await p.$disconnect();
