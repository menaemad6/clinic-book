
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DoctorProfile from "@/features/doctor-page/doctor-profile";
import BookingForm from "@/features/booking/ui/booking-form";
import { AiSuggestionPanel } from "@/features/ai/AiSuggestionPanel";

type DoctorPageProps = {
  params: Promise<{ slug: string }>;
};

const weekdays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default async function DoctorPage({ params }: DoctorPageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .select("id, name, slug, status")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (tenantError || !tenant) {
    notFound();
  }

  const { data: doctors, error: doctorsError } = await supabase
    .from("doctors")
    .select("id, name, specialty, bio, phone, photo_url")
    .eq("tenant_id", tenant.id);

  if (doctorsError) {
    throw new Error("Unable to load clinic doctors.");
  }

  if (!doctors?.length) {
    notFound();
  }

  const doctorIds = doctors.map((doctor) => doctor.id);

  const [
    { data: locations, error: locationsError },
    { data: services, error: servicesError },
    { data: workingHours, error: hoursError },
  ] = await Promise.all([
    supabase
      .from("locations")
      .select("id, doctor_id, name, address, map_url, phone, is_default")
      .eq("tenant_id", tenant.id)
      .in("doctor_id", doctorIds)
      .order("is_default", { ascending: false }),

    supabase
      .from("services")
      .select("id, doctor_id, name, duration_min, is_default")
      .eq("tenant_id", tenant.id)
      .in("doctor_id", doctorIds)
      .order("is_default", { ascending: false }),

    supabase
      .from("working_hours")
      .select("doctor_id, weekday, start_time, end_time, location_id")
      .eq("tenant_id", tenant.id)
      .in("doctor_id", doctorIds)
      .order("weekday"),
  ]);

  if (locationsError || servicesError || hoursError) {
    throw new Error("Unable to load clinic information.");
  }

  const aiDoctors = doctors.map((doctor) => {
    const doctorServices =
      services?.filter((service) => service.doctor_id === doctor.id) ?? [];
    const defaultService =
      doctorServices.find((service) => service.is_default) ?? doctorServices[0];

    return {
      id: doctor.id,
      name: doctor.name,
      specialty: doctor.specialty ?? "General",
      serviceName: defaultService?.name ?? "Consultation",
      bookingHref: `#booking-${doctor.id}`,
    };
  });

  return (
    <main className="cb-container">
      <header className="cb-section">
        <p className="cb-eyebrow">CLINICBOOK</p>
        <h1>{tenant.name}</h1>
        <p>Meet our doctors and explore our clinic locations.</p>
      </header>

      <section className="cb-section">
        <AiSuggestionPanel tenantId={tenant.id} doctors={aiDoctors} />
      </section>

      <section className="cb-section">
        <h2>Our Doctors</h2>

        {doctors.map((doctor) => {
          const doctorLocations =
            locations?.filter(
              (location) => location.doctor_id === doctor.id,
            ) ?? [];

          const doctorServices =
            services?.filter(
              (service) => service.doctor_id === doctor.id,
            ) ?? [];

          const defaultService =
            doctorServices.find((service) => service.is_default) ??
            doctorServices[0];

          const doctorHours =
            workingHours?.filter(
              (hours) => hours.doctor_id === doctor.id,
            ) ?? [];

          return (
            <section className="cb-section" key={doctor.id}>
              <DoctorProfile
                name={doctor.name}
                specialty={doctor.specialty ?? ""}
                bio={doctor.bio ?? ""}
                photoUrl={doctor.photo_url ?? undefined}
              />

              {defaultService && doctorLocations.length > 0 && (
                <a className="cb-booking-cta" href={`#booking-${doctor.id}`}>
                  Book an appointment
                </a>
              )}

              {doctor.phone && (
                <p>
                  Contact:{" "}
                  <a href={`tel:${doctor.phone}`}>{doctor.phone}</a>
                </p>
              )}

              <h3>Locations</h3>

              {doctorLocations.length === 0 ? (
                <p>No locations are currently available.</p>
              ) : (
                <div className="cb-section">
                  {doctorLocations.map((location) => {
                    const locationHours = doctorHours.filter(
                      (hours) =>
                        hours.location_id === location.id ||
                        hours.location_id === null,
                    );

                    return (
                      <article className="cb-card" key={location.id}>
                        <h4>{location.name}</h4>

                        {location.is_default && (
                          <p className="cb-eyebrow">MAIN LOCATION</p>
                        )}

                        <p>{location.address}</p>

                        {location.phone && (
                          <p>
                            Phone:{" "}
                            <a href={`tel:${location.phone}`}>
                              {location.phone}
                            </a>
                          </p>
                        )}

                        {location.map_url && (
                          <a
                            href={location.map_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View on map
                          </a>
                        )}

                        <h4>Working Hours</h4>

                        {weekdays.map((day, index) => {
                          const dayHours = locationHours.filter(
                            (hours) => hours.weekday === index,
                          );

                          return (
                            <p key={day}>
                              {day}:{" "}
                              {dayHours.length > 0
                                ? dayHours
                                    .map(
                                      (hours) =>
                                        `${hours.start_time.slice(0, 5)} - ${hours.end_time.slice(0, 5)}`,
                                    )
                                    .join(", ")
                                : "Closed"}
                            </p>
                          );
                        })}

                        <h4>Booking Service</h4>

                        {defaultService ? (
                          <p>
                            {defaultService.name} (
                            {defaultService.duration_min} minutes)
                          </p>
                        ) : (
                          <p>Booking information will be available soon.</p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}

              {defaultService && doctorLocations.length > 0 && (
                <BookingForm
                  doctorId={doctor.id}
                  doctorName={doctor.name}
                  serviceId={defaultService.id}
                  locations={doctorLocations.map((location) => ({
                    id: location.id,
                    name: location.name,
                    address: location.address,
                  }))}
                />
              )}
            </section>
          );
        })}
      </section>

      <footer className="cb-section">
        <p>ClinicBook — Appointments made simple.</p>
      </footer>
    </main>
  );
}
