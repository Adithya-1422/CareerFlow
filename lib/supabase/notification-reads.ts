
import { createClient } from "@/lib/supabase/client";

import {
  NOTIFICATION_EVENT,
} from "@/lib/notifications";

// AUTHENTICATED DATABASE CLIENT

async function getAuthenticatedClient() {
  const supabase = createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Authentication required.");
  }

  return {
    supabase,
    userId: user.id,
  };
}

// NOTIFY DASHBOARD COMPONENTS

function notifyReadStatusChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new Event(NOTIFICATION_EVENT)
    );
  }
}

// GET READ NOTIFICATION IDS

export async function getCloudReadNotificationIds():
  Promise<string[]> {

  const { supabase, userId } =
    await getAuthenticatedClient();

  const ids: string[] = [];
  const pageSize = 500;
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("notification_reads")
      .select("notification_id")
      .eq("user_id", userId)
      .order("notification_id")
      .range(offset, offset + pageSize - 1);

    if (error) throw error;

    ids.push(
      ...data.map((item) => item.notification_id)
    );

    if (data.length < pageSize) break;

    offset += pageSize;
  }

  return ids;
}

// MARK NOTIFICATION AS READ

export async function markCloudNotificationAsRead(
  id: string
): Promise<void> {

  const { supabase, userId } =
    await getAuthenticatedClient();

  const { error } = await supabase
    .from("notification_reads")
    .upsert(
      {
        user_id: userId,
        notification_id: id,
      },
      {
        onConflict: "user_id,notification_id",
        ignoreDuplicates: true,
      }
    );

  if (error) throw error;

  notifyReadStatusChanged();
}

// MARK NOTIFICATION AS UNREAD

export async function markCloudNotificationAsUnread(
  id: string
): Promise<void> {

  const { supabase, userId } =
    await getAuthenticatedClient();

  const { error } = await supabase
    .from("notification_reads")
    .delete()
    .eq("user_id", userId)
    .eq("notification_id", id);

  if (error) throw error;

  notifyReadStatusChanged();
}

// MARK MULTIPLE NOTIFICATIONS AS READ

export async function markAllCloudNotificationsAsRead(
  ids: string[]
): Promise<void> {

  const uniqueIds = [...new Set(ids)];

  if (uniqueIds.length === 0) return;

  const { supabase, userId } =
    await getAuthenticatedClient();

  const records = uniqueIds.map((id) => ({
    user_id: userId,
    notification_id: id,
  }));

  const { error } = await supabase
    .from("notification_reads")
    .upsert(records, {
      onConflict: "user_id,notification_id",
      ignoreDuplicates: true,
    });

  if (error) throw error;

  notifyReadStatusChanged();
}
