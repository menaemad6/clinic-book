import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPatientBookings } from "@/features/auth/patient-bookings";

const { getUser, from } = vi.hoisted(() => ({ getUser: vi.fn(), from: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createClient: () => ({ auth: { getUser } }) }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from }) }));

describe("patient booking access", () => {
  beforeEach(() => vi.resetAllMocks());

  it("never reads patient data without a verified session", async () => {
    getUser.mockResolvedValue({ data: { user: { email: "test@example.com" } } });
    expect(await getPatientBookings()).toBeNull();
    expect(from).not.toHaveBeenCalled();
  });

  it("does not read the bookings table without matching patient records", async () => {
    getUser.mockResolvedValue({
      data: {
        user: {
          id: "verified-id",
          email: "TEST@example.com",
          email_confirmed_at: "confirmed",
        },
      },
    });
    const eq = vi.fn().mockResolvedValue({ data: [], error: null });
    const is = vi.fn().mockReturnValue({ eq });
    from.mockReturnValue({ select: () => ({ eq, is }) });
    expect(await getPatientBookings()).toEqual([]);
    expect(eq).toHaveBeenCalledWith("auth_user_id", "verified-id");
    expect(is).toHaveBeenCalledWith("auth_user_id", null);
    expect(eq).toHaveBeenCalledWith("email", "test@example.com");
    expect(from).not.toHaveBeenCalledWith("bookings");
  });
});
