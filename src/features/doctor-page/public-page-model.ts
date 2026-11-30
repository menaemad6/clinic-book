export type PublicDoctor = {
  id: string;
  name: string;
  specialty?: string | null;
};

type PublicLocation = { doctor_id: string };
type PublicService = { doctor_id: string; name: string; is_default: boolean };
type PublicHours = { doctor_id: string };

export type BookableDoctor<
  TDoctor extends PublicDoctor,
  TLocation extends PublicLocation,
  TService extends PublicService,
  THours extends PublicHours,
> = {
  doctor: TDoctor;
  doctorLocations: TLocation[];
  defaultService: TService | undefined;
  doctorHours: THours[];
};

export type AiDoctor = {
  id: string;
  name: string;
  specialty: string;
  serviceName: string;
  bookingHref: string;
};

export function groupBookableDoctors<
  TDoctor extends PublicDoctor,
  TLocation extends PublicLocation,
  TService extends PublicService,
  THours extends PublicHours,
>(
  doctors: TDoctor[],
  locations: TLocation[] | null,
  services: TService[] | null,
  workingHours: THours[] | null,
) {
  const bookable: BookableDoctor<TDoctor, TLocation, TService, THours>[] = doctors.map(
    (doctor) => {
      const doctorLocations =
        locations?.filter((location) => location.doctor_id === doctor.id) ?? [];
      const doctorServices = services?.filter((service) => service.doctor_id === doctor.id) ?? [];
      const defaultService =
        doctorServices.find((service) => service.is_default) ?? doctorServices[0];
      const doctorHours =
        workingHours?.filter((hours) => hours.doctor_id === doctor.id) ?? [];

      return { doctor, doctorLocations, defaultService, doctorHours };
    },
  );

  const bookableItems = bookable.filter(
    (item) => item.defaultService && item.doctorLocations.length > 0,
  );

  const aiDoctors: AiDoctor[] = bookable.flatMap(({ doctor, defaultService }) =>
    defaultService
      ? [
          {
            id: doctor.id,
            name: doctor.name,
            specialty: doctor.specialty ?? "",
            serviceName: defaultService.name,
            bookingHref: `#booking-${doctor.id}`,
          },
        ]
      : [],
  );

  return { bookable, bookableItems, aiDoctors };
}
