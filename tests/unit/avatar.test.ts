import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BoringAvatar from "boring-avatars";

import { AVATAR_COLORS, AVATAR_VARIANT } from "@/lib/avatar";

function renderAvatar(email: string) {
  return renderToStaticMarkup(
    React.createElement(BoringAvatar, {
      name: email,
      variant: AVATAR_VARIANT,
      colors: AVATAR_COLORS,
      size: 40,
    }),
  );
}

describe("account avatar", () => {
  it("renders the same avatar for the same email", () => {
    expect(renderAvatar("mena@klinic.website")).toBe(renderAvatar("mena@klinic.website"));
  });

  it("renders different avatars for different emails", () => {
    expect(renderAvatar("mena@klinic.website")).not.toBe(renderAvatar("sara@klinic.website"));
  });

  it("uses the Klinic pine palette", () => {
    const svg = renderAvatar("mena@klinic.website").toUpperCase();
    expect(AVATAR_COLORS.some((color) => svg.includes(color.toUpperCase()))).toBe(true);
  });
});
