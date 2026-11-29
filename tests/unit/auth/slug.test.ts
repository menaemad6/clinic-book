import { describe, expect, it } from "vitest";
import { slugSchema } from "@/features/auth/signup-schema";

describe("signup subdomains", () => {
  it.each(["clinic", "clinic-24", "a".repeat(30)])("accepts %s", (slug) => {
    expect(slugSchema.safeParse(slug).success).toBe(true);
  });

  it.each(["www", "admin", "ab", "-clinic", "clinic-", "MyClinic", "my_clinic", "a".repeat(31)])(
    "rejects %s",
    (slug) => expect(slugSchema.safeParse(slug).success).toBe(false),
  );
});
