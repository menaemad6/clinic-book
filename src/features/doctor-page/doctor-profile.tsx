import Image from "next/image";
import { Column, Heading, Row, Text } from "@once-ui-system/core";

type DoctorProfileProps = {
  name: string;
  specialty: string;
  bio: string;
  photoUrl?: string;
};

function initialsOf(name: string) {
  const clean = name.replace(/^(dr\.?|prof\.?|professor|consultant)\s+/i, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
}

export default function DoctorProfile({ name, specialty, bio, photoUrl }: DoctorProfileProps) {
  return (
    <Column fillWidth gap="16">
      <Row gap="24" vertical="center" wrap>
        <div className="cb-doctor-portrait" aria-hidden={photoUrl ? undefined : true}>
          {photoUrl ? (
            <Image
              src={photoUrl}
              alt={`Portrait of ${name}`}
              width={120}
              height={120}
              unoptimized
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <span className="cb-doctor-initials">{initialsOf(name)}</span>
          )}
        </div>

        <Column gap="8" flex={1} style={{ minWidth: "16rem" }}>
          <Text className="cb-eyebrow">YOUR DOCTOR</Text>
          <Heading as="h2" textVariant="display-strong-xs">
            {name}
          </Heading>
          {specialty ? (
            <Text textVariant="body-strong-m" onBackground="brand-medium">
              {specialty}
            </Text>
          ) : null}
        </Column>
      </Row>

      {bio ? (
        <Text textVariant="body-default-m" onBackground="neutral-weak" className="cb-prose">
          {bio}
        </Text>
      ) : null}
    </Column>
  );
}
