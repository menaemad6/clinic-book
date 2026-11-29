export function missingPublishRequirements(
  doctor: { name: string; specialty: string | null } | null,
  locations: number,
  services: number,
  workingDays: number,
) {
  const missing: string[] = [];
  if (!doctor?.name.trim() || !doctor.specialty?.trim()) missing.push("doctor name and specialty");
  if (!locations) missing.push("at least one location");
  if (!services) missing.push("a service");
  if (!workingDays) missing.push("at least one working day");
  return missing;
}
