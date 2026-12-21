import { Button, Column, Heading, Logo, Row, Text } from "@once-ui-system/core";

import { SurfaceCard } from "@/components/surface-card";
import ManageBooking from "@/features/booking/ui/manage-booking";
import { getBookingDetails } from "@/features/booking/core/service";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Manage your booking | Klinic",
  robots: { index: false, follow: false },
};

type ManageBookingPageProps = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ action?: string }>;
};

function BookingNotFound() {
  return (
    <Column
      as="main"
      fillWidth
      horizontal="center"
      vertical="center"
      paddingX="24"
      paddingY="64"
      gap="24"
      style={{ minHeight: "100dvh" }}
    >
      <Logo text="Klinic" monogram="C" tone="brand" href="/" />
      <SurfaceCard maxWidth="s" padding="32" gap="12">
        <Heading as="h1" textVariant="heading-strong-l">
          Booking not found
        </Heading>
        <Text textVariant="body-default-m" onBackground="neutral-weak">
          Check the link and try again. If you booked recently, use the manage link in your
          confirmation.
        </Text>
        <Row>
          <Button href="/" variant="secondary">
            Go to Klinic
          </Button>
        </Row>
      </SurfaceCard>
    </Column>
  );
}

export default async function ManageBookingPage({
  params,
  searchParams,
}: ManageBookingPageProps) {
  const { token } = await params;
  const { action } = await searchParams;
  const initialAction = action === "confirm" || action === "cancel" ? action : null;

  if (!token) return <BookingNotFound />;

  const admin = createAdminClient();
  const { data: booking, error } = await admin
    .from("bookings")
    .select("doctor_id, location_id")
    .eq("manage_token", token)
    .maybeSingle();

  if (error) throw new Error("Unable to load booking.");
  if (!booking) return <BookingNotFound />;

  const details = await getBookingDetails(token);
  if (!details) return <BookingNotFound />;

  return (
    <>
      <header className="cb-public-header">
        <Row
          className="cb-container cb-public-header-inner"
          vertical="center"
          horizontal="between"
          gap="16"
          wrap
        >
          <Logo text="Klinic" monogram="C" tone="brand" href="/" size="s" />
          <Text textVariant="body-default-s" onBackground="neutral-weak">
            Private link
          </Text>
        </Row>
      </header>
      <ManageBooking
        token={token}
        doctorId={booking.doctor_id}
        locationId={booking.location_id}
        initialAction={initialAction}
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
    </>
  );
}
