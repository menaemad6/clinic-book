import { beforeEach, describe, expect, it, vi } from "vitest";
import { registerDoctor } from "@/app/(auth)/signup/actions";

const db = vi.hoisted(() => ({
  from: vi.fn(),
  createUser: vi.fn(),
  deleteUser: vi.fn(),
  signInWithPassword: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw Error(url);
  }),
}));
vi.mock("next/headers", () => ({ headers: () => new Headers() }));
vi.mock("next/navigation", () => ({ redirect: db.redirect }));
vi.mock("@/server/api/rate-limit", () => ({ rateLimit: () => true }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: db.from,
    auth: { admin: { createUser: db.createUser, deleteUser: db.deleteUser } },
  }),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({ auth: { signInWithPassword: db.signInWithPassword } }),
}));

function form() {
  const fields = new FormData();
  const values = {
    fullName: "Test Doctor",
    email: "test@example.com",
    type: "doctor",
    practice: "Test Practice",
    slug: "test-practice",
    terms: "on",
  };
  for (const [key, value] of Object.entries(values)) fields.set(key, value);
  return fields;
}

describe("practice signup", () => {
  const tenantDelete = vi.fn();
  const insert = vi.fn();
  beforeEach(() => {
    vi.clearAllMocks();
    insert.mockResolvedValue({ error: null });
    tenantDelete.mockResolvedValue({ error: null });
    db.from.mockReturnValue({ insert, delete: () => ({ eq: tenantDelete }) });
    db.createUser.mockResolvedValue({ data: { user: { id: "owner" } }, error: null });
    db.signInWithPassword.mockResolvedValue({ error: null });
  });

  it("returns a slug conflict without creating a user", async () => {
    insert.mockResolvedValueOnce({ error: { code: "23505" } });
    expect(await registerDoctor(null, form())).toMatchObject({ field: "slug" });
    expect(db.createUser).not.toHaveBeenCalled();
  });

  it("releases the reserved slug on duplicate email", async () => {
    db.createUser.mockResolvedValueOnce({ error: { code: "email_exists" } });
    expect(await registerDoctor(null, form())).toMatchObject({ field: "email" });
    expect(tenantDelete).toHaveBeenCalledWith("id", insert.mock.calls[0][0].id);
    expect(db.deleteUser).not.toHaveBeenCalled();
  });

  it("removes partial signup records if sign-in fails", async () => {
    db.signInWithPassword.mockResolvedValueOnce({ error: { message: "no session" } });
    expect(await registerDoctor(null, form())).toMatchObject({
      error: expect.stringContaining("Could not sign you in"),
    });
    expect(db.deleteUser).toHaveBeenCalledWith("owner");
    expect(tenantDelete).toHaveBeenCalledWith("id", insert.mock.calls[0][0].id);
  });

  it("creates the owner and page, signs in, and goes to onboarding", async () => {
    await expect(registerDoctor(null, form())).rejects.toThrow("/onboarding");
    const tenantId = insert.mock.calls[0][0].id;
    expect(db.createUser).toHaveBeenCalledWith(
      expect.objectContaining({ email: "test@example.com", email_confirm: true, password: expect.any(String) }),
    );
    expect(db.signInWithPassword).toHaveBeenCalledWith({
      email: "test@example.com",
      password: expect.any(String),
    });
    expect(insert).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ id: "owner", tenant_id: tenantId, role: "owner" }),
    );
    expect(insert).toHaveBeenNthCalledWith(3, { tenant_id: tenantId });
    expect(tenantDelete).not.toHaveBeenCalled();
  });
});
