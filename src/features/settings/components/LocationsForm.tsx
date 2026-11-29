"use client";

import { Button, Checkbox, Column, Grid, Heading, Input, Row, Text } from "@once-ui-system/core";
import { useActionState } from "react";

import { deleteLocation, saveLocation } from "../actions";
import type { SettingsLocation } from "../types";
import { FormMessage, IDLE, SettingsForm } from "./SettingsSection";

function LocationFields({
  location,
  errors,
}: {
  location: SettingsLocation | null;
  errors?: Record<string, string>;
}) {
  const key = location?.id ?? "new";
  return (
    <>
      <Grid columns={2} s={{ columns: 1 }} gap="12">
        <Input
          id={`loc-name-${key}`}
          name="name"
          label="Name"
          defaultValue={location?.name ?? ""}
          required
          errorMessage={errors?.name}
        />
        <Input
          id={`loc-address-${key}`}
          name="address"
          label="Address"
          defaultValue={location?.address ?? ""}
          required
          errorMessage={errors?.address}
        />
        <Input
          id={`loc-map-${key}`}
          name="mapUrl"
          label="Map link"
          type="url"
          defaultValue={location?.mapUrl ?? ""}
          errorMessage={errors?.mapUrl}
        />
        <Input
          id={`loc-phone-${key}`}
          name="phone"
          label="Phone"
          type="tel"
          defaultValue={location?.phone ?? ""}
          errorMessage={errors?.phone}
        />
      </Grid>
      <Checkbox
        id={`loc-default-${key}`}
        name="isDefault"
        label="Default location"
        defaultChecked={location?.isDefault ?? false}
      />
    </>
  );
}

function DeleteLocation({ doctorId, locationId }: { doctorId: string; locationId: string }) {
  const [state, action, pending] = useActionState(
    deleteLocation.bind(null, doctorId, locationId),
    IDLE,
  );
  return (
    <Row as="form" action={action} gap="12" vertical="center" wrap>
      <Button type="submit" variant="secondary" tone="danger" size="s" loading={pending}>
        Delete location
      </Button>
      <FormMessage state={state} />
    </Row>
  );
}

export function LocationsForm({
  doctorId,
  locations,
}: {
  doctorId: string;
  locations: SettingsLocation[];
}) {
  return (
    <Column gap="16">
      <Column gap="4">
        <Heading as="h2" variant="heading-strong-m">
          Locations
        </Heading>
        <Text onBackground="neutral-weak">
          Patients pick a location when they book. You need at least one.
        </Text>
      </Column>

      {locations.map((location) => (
        <Column key={location.id} gap="8">
          <SettingsForm action={saveLocation.bind(null, doctorId, location.id)}>
            {({ errors }) => <LocationFields location={location} errors={errors} />}
          </SettingsForm>
          <DeleteLocation doctorId={doctorId} locationId={location.id} />
        </Column>
      ))}

      <SettingsForm
        title="Add a location"
        submitLabel="Add location"
        action={saveLocation.bind(null, doctorId, null)}
      >
        {({ errors }) => <LocationFields location={null} errors={errors} />}
      </SettingsForm>
    </Column>
  );
}
