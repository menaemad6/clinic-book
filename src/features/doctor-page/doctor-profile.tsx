
import Image from "next/image";
import { Column, Heading, Text, Tag } from "@once-ui-system/core";

type DoctorProfileProps = {
  name: string;
  specialty: string;
  bio: string;
  photoUrl?: string;
};

export default function DoctorProfile({
  name,
  specialty,
  bio,
  photoUrl,
}: DoctorProfileProps) {
  return (
    <Column
      fillWidth
      gap="16"
      padding="24"
      background="surface"
      border
      radius="l"
    >
      {photoUrl ? (
        <Image
          src={photoUrl}
          alt={name}
          width={120}
          height={120}
          unoptimized
          style={{
            objectFit: "cover",
            borderRadius: "50%",
          }}
        />
      ) : null}

      <Tag label="Medical Professional" variant="gradient" />

      <Heading as="h1" variant="display-strong-s">
        {name}
      </Heading>

      <Text variant="body-strong-m">{specialty}</Text>

      <Text variant="body-default-m" onBackground="neutral-weak">
        {bio}
      </Text>
    </Column>
  );
}
