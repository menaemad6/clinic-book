import { beforeEach, describe, expect, it, vi } from "vitest";
import { saveOnboarding } from "@/app/onboarding/actions";

const db = vi.hoisted(() => ({ get: vi.fn(), from: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw Error(url);
  },
}));
vi.mock("@/features/tenant/onboarding-data", () => ({ getOnboardingData: db.get }));

function form(step: string, values: Record<string, string> = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({ step, ...values })) data.set(key, value);
  return data;
}

describe("onboarding server actions", () => {
  const locations: { name: string; id: string }[] = [];
  const insert = vi.fn(async (row: { name: string }) => {
    locations.push({ name: row.name, id: String(locations.length) });
    return { error: null };
  });
  const filter = vi.fn();
  const update = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    locations.length = 0;
    filter.mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
    update.mockReturnValue({ eq: filter });
    db.from.mockReturnValue({ insert, update });
    db.get.mockImplementation(async () => ({
      db,
      doctorId: "doctor-1",
      tenantId: "tenant-1",
      tenant: { status: "pending" },
      doctor: { name: "Test Doctor", specialty: "Dermatology" },
      locations: [...locations],
      service: { name: "Consultation" },
      hours: [{ weekday: 0 }],
    }));
  });

  it("adds two locations to the signed-in owner and publishes the saved setup", async () => {
    for (const name of ["First Clinic", "Second Clinic"]) {
      await expect(
        saveOnboarding(
          form("locations", {
            id: "",
            name,
            address: "Test address",
            map: "",
            phone: "",
            tenant_id: "other",
          }),
        ),
      ).rejects.toThrow("/onboarding?step=locations");
    }
    expect(insert).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        tenant_id: "tenant-1",
        doctor_id: "doctor-1",
        name: "First Clinic",
        is_default: true,
      }),
    );
    expect(insert).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        tenant_id: "tenant-1",
        doctor_id: "doctor-1",
        name: "Second Clinic",
        is_default: false,
      }),
    );
    await expect(saveOnboarding(form("publish"))).rejects.toThrow("/onboarding?step=publish");
    expect(update).toHaveBeenCalledWith({ status: "active" });
    expect(filter).toHaveBeenCalledWith("id", "tenant-1");
  });

  it("saves a location in place when redirect=0", async () => {
    await expect(
      saveOnboarding(
        form("locations", {
          id: "",
          name: "In-place Clinic",
          address: "Test address",
          map: "",
          phone: "",
          redirect: "0",
        }),
      ),
    ).resolves.toBeUndefined();
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ name: "In-place Clinic", tenant_id: "tenant-1" }),
    );
  });
  it("blocks publishing with no saved locations", async () => {
    await expect(saveOnboarding(form("publish"))).rejects.toThrow("step=publish&error=1");
    expect(db.from).not.toHaveBeenCalled();
  });

  it("does not allow an unauthenticated caller to make a change", async () => {
    db.get.mockResolvedValueOnce(null);
    await saveOnboarding(form("publish"));
    expect(db.from).not.toHaveBeenCalled();
  });
});
