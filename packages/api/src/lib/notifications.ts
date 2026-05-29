import { notifications } from "@do-kitu/db/schema";
import type { Database } from "@do-kitu/db";

export interface CreateNotificationInput {
  userId: string;
  type: string;
  title: string;
  body?: string;
  data?: Record<string, string>;
}

/**
 * Insert a notification row for a user.
 * Use this from any tRPC mutation to notify users of events.
 */
export async function createNotification(
  db: Database,
  input: CreateNotificationInput
) {
  await db.insert(notifications).values({
    userId: input.userId,
    type: input.type,
    title: input.title,
    body: input.body ?? null,
    data: input.data ?? null,
  });
}

/**
 * Insert notifications for multiple users at once.
 */
export async function createNotifications(
  db: Database,
  inputs: CreateNotificationInput[]
) {
  if (inputs.length === 0) return;

  await db.insert(notifications).values(
    inputs.map((input) => ({
      userId: input.userId,
      type: input.type,
      title: input.title,
      body: input.body ?? null,
      data: input.data ?? null,
    }))
  );
}
