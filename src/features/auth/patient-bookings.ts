import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function getPatientBookings() {
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user?.email_confirmed_at) return null;

  const linked = await client.from("patients").select("id").eq("auth_user_id", user.id);
  if (linked.error) throw Error("Could not load patient records.");

  // Bookings are staff-only under RLS. Restrict the admin query to
  // patient rows owned by the verified user or carrying their verified email.
  const db = createAdminClient();

  const byEmail = user.email
    ? await db
        .from("patients")
        .select("id")
        .is("auth_user_id", null)
        .eq("email", user.email.toLowerCase())
    : { error: null, data: [] };
  if (byEmail.error) throw Error("Could not load patient records");
  const ids = new Set([...linked.data, ...byEmail.data].map(({ id }) => id));
  if (!ids.size) return [];

  const bookings = await db
    .from("bookings")
    .select("id, start_at, status, manage_token, doctors(name), locations(name), services(name)")
    .in("patient_id", [...ids])
    .neq("status", "blocked")
    .order("start_at", { ascending: false })
    .limit(100);
  if (bookings.error) throw Error("Could not load bookings");
  return bookings.data;
}
