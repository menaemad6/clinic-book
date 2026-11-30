import { Column, Heading, Text } from "@once-ui-system/core";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "start" | "center";
};

/** A clear section header for public pages. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "start",
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <Column
      gap="8"
      maxWidth="l"
      horizontal={centered ? "center" : undefined}
      style={centered ? { textAlign: "center", marginInline: "auto" } : undefined}
    >
      {eyebrow ? <Text className="cb-eyebrow">{eyebrow}</Text> : null}
      <Heading as="h2" textVariant="heading-strong-l">
        {title}
      </Heading>
      {description ? (
        <Text textVariant="body-default-m" onBackground="neutral-weak">
          {description}
        </Text>
      ) : null}
    </Column>
  );
}
