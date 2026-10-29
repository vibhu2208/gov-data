import { prisma } from "@/lib/prisma";
import { getLinkedRecruitmentIds } from "@/lib/recruitment-links";

/**
 * Fan out in-app notifications to users following linked recruitments.
 * Idempotent via @@unique([userId, updateId, channel]).
 */
export async function notifyFollowersOfUpdate(updateId: string) {
  const recruitmentIds = await getLinkedRecruitmentIds(updateId);
  if (!recruitmentIds.length) {
    return { created: 0, followers: 0 };
  }

  const follows = await prisma.userRecruitment.findMany({
    where: {
      recruitmentId: { in: recruitmentIds },
      isFollowing: true,
    },
    select: { userId: true },
  });

  const userIds = Array.from(new Set(follows.map((f) => f.userId)));
  if (!userIds.length) {
    return { created: 0, followers: 0 };
  }

  const result = await prisma.userNotification.createMany({
    data: userIds.map((userId) => ({
      userId,
      updateId,
      channel: "in_app",
    })),
    skipDuplicates: true,
  });

  return { created: result.count, followers: userIds.length };
}
