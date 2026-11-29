import ManageBooking from "@/features/booking/ui/manage-booking";

type ManageBookingPageProps = {
  params: Promise<{ token: string }>;
};

export default async function ManageBookingPage({
  params,
}: ManageBookingPageProps) {
  const { token } = await params;

  if (!token) {
    return <p>Booking not found.</p>;
  }

  return <ManageBooking />;
}