import ManageBooking from "@/features/booking/ui/manage-booking";
import { getBookingDetails } from "@/features/booking/core/service";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Manage your booking | ClinicBook",
  robots: { index: false, follow: false },
};

type ManageBookingPageProps = {
  params: Promise<{ token: string }>;
};

export default async function ManageBookingPage({ params }: ManageBookingPageProps) {
  const { token } = await params;

  if (!token) return <p className="cb-container cb-section">Booking not found.</p>;

  const admin = createAdminClient();
  const { data: booking, error } = await admin
    .from("bookings")
    .select("doctor_id, location_id")
    .eq("manage_token", token)
    .maybeSingle();

  if (error) throw new Error("Unable to load booking.");
  if (!booking)
    return (
      <p className="cb-container cb-section">Booking not found. Check the link and try again.</p>
    );

  const details = await getBookingDetails(token);
  if (!details)
    return (
      <p className="cb-container cb-section">Booking not found. Check the link and try again.</p>
    );

  return (
    <ManageBooking
      token={token}
      doctorId={booking.doctor_id}
      locationId={booking.location_id}
      initialDetails={{
        status: details.status,
        startAt: details.startAt,
        endAt: details.endAt,
        doctorName: details.doctorName,
        doctorPhone: details.doctorPhone,
        locationName: details.locationName,
        locationAddress: details.locationAddress,
        locationMapUrl: details.locationMapUrl,
        serviceName: details.serviceName,
        durationMin: details.durationMin,
      }}
    />
  );
}
