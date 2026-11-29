"use client";

import { Grid, Input, Textarea } from "@once-ui-system/core";

import { saveProfile, saveService } from "../actions";
import type { SettingsDoctor, SettingsService } from "../types";
import { SettingsForm } from "./SettingsSection";

export function ProfileForm({ doctor }: { doctor: SettingsDoctor }) {
  return (
    <SettingsForm
      title="Profile"
      description="Shown on your public page."
      action={saveProfile.bind(null, doctor.id)}
    >
      {({ errors }) => (
        <>
          <Grid columns={2} s={{ columns: 1 }} gap="12">
            <Input
              id="profile-name"
              name="name"
              label="Doctor name"
              defaultValue={doctor.name}
              required
              errorMessage={errors?.name}
            />
            <Input
              id="profile-specialty"
              name="specialty"
              label="Specialty"
              defaultValue={doctor.specialty ?? ""}
              required
              errorMessage={errors?.specialty}
            />
            <Input
              id="profile-phone"
              name="phone"
              label="Phone"
              type="tel"
              defaultValue={doctor.phone ?? ""}
              errorMessage={errors?.phone}
            />
            <Input
              id="profile-photo"
              name="photoUrl"
              label="Photo link"
              type="url"
              defaultValue={doctor.photoUrl ?? ""}
              errorMessage={errors?.photoUrl}
            />
          </Grid>
          <Textarea
            id="profile-bio"
            name="bio"
            label="Short bio"
            lines={4}
            defaultValue={doctor.bio ?? ""}
            errorMessage={errors?.bio}
          />
        </>
      )}
    </SettingsForm>
  );
}

export function ServiceForm({
  doctorId,
  service,
}: {
  doctorId: string;
  service: SettingsService | null;
}) {
  return (
    <SettingsForm
      title="Service"
      description="Your visit type. A 5-minute buffer is added between visits."
      action={saveService.bind(null, doctorId, service?.id ?? null)}
    >
      {({ errors }) => (
        <Grid columns={2} s={{ columns: 1 }} gap="12">
          <Input
            id="service-name"
            name="name"
            label="Visit type"
            placeholder="Consultation"
            defaultValue={service?.name ?? ""}
            required
            errorMessage={errors?.name}
          />
          <Input
            id="service-duration"
            name="durationMin"
            label="Duration (minutes)"
            type="number"
            min={5}
            max={240}
            step={5}
            defaultValue={service?.durationMin ?? 30}
            required
            errorMessage={errors?.durationMin}
          />
        </Grid>
      )}
    </SettingsForm>
  );
}
