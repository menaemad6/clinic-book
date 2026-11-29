"use client";

import { Button, Column, Grid, Heading, Input, Row, Select, Text } from "@once-ui-system/core";
import { useActionState, useState } from "react";

import type { StaffRole } from "@/features/dashboard/types";

import { addDoctor, inviteStaff, removeDoctor, removeStaff } from "../team-actions";
import { INVITE_ROLES, type TeamDoctor, type TeamMember } from "../team";
import type { ActionState } from "../types";
import { FormMessage, IDLE, SettingsForm } from "./SettingsSection";

const ROLE_LABEL: Record<StaffRole, string> = {
  owner: "Owner",
  manager: "Manager",
  receptionist: "Receptionist",
  doctor: "Doctor",
};

function RemoveButton({ label, action }: { label: string; action: () => Promise<ActionState> }) {
  const [state, formAction, pending] = useActionState(action, IDLE);
  return (
    <Row as="form" action={formAction} gap="8" vertical="center" wrap>
      <FormMessage state={state} />
      <Button type="submit" variant="secondary" tone="danger" size="s" loading={pending}>
        {label}
      </Button>
    </Row>
  );
}

function ListRow({
  title,
  detail,
  action,
}: {
  title: string;
  detail: string;
  action?: React.ReactNode;
}) {
  return (
    <Row as="li" padding="12" gap="12" vertical="center" horizontal="between" wrap>
      <Column gap="2" style={{ minWidth: "12rem" }}>
        <Text variant="body-strong-s">{title}</Text>
        <Text variant="body-default-xs" onBackground="neutral-weak">
          {detail}
        </Text>
      </Column>
      {action}
    </Row>
  );
}

function RoleSelect() {
  const [role, setRole] = useState<string>("receptionist");
  return (
    <>
      <Select
        id="invite-role"
        label="Role"
        value={role}
        options={INVITE_ROLES.map((value) => ({ value, label: ROLE_LABEL[value] }))}
        onValueChange={(next) => setRole(Array.isArray(next) ? (next[0] ?? role) : next)}
      />
      <input type="hidden" name="role" value={role} />
    </>
  );
}

const listStyle = { listStyle: "none", margin: 0, padding: 0 } as const;

export function TeamPanel({
  doctors,
  staff,
  viewerId,
}: {
  doctors: TeamDoctor[];
  staff: TeamMember[];
  viewerId: string;
}) {
  return (
    <Column gap="24">
      <Column gap="12">
        <Heading as="h2" variant="heading-strong-m">
          Doctors
        </Heading>
        <Column as="ul" className="cb-card" style={listStyle}>
          {doctors.map((doctor) => (
            <ListRow
              key={doctor.id}
              title={doctor.name}
              detail={doctor.specialty ?? "No specialty yet"}
              action={
                doctors.length > 1 ? (
                  <RemoveButton label="Remove" action={removeDoctor.bind(null, doctor.id)} />
                ) : null
              }
            />
          ))}
        </Column>
        <SettingsForm title="Add a doctor" submitLabel="Add doctor" action={addDoctor}>
          {({ errors }) => (
            <Grid columns={2} s={{ columns: 1 }} gap="12">
              <Input
                id="new-doctor-name"
                name="name"
                label="Doctor name"
                required
                errorMessage={errors?.name}
              />
              <Input
                id="new-doctor-specialty"
                name="specialty"
                label="Specialty"
                required
                errorMessage={errors?.specialty}
              />
            </Grid>
          )}
        </SettingsForm>
      </Column>

      <Column gap="12">
        <Heading as="h2" variant="heading-strong-m">
          Staff
        </Heading>
        <Column as="ul" className="cb-card" style={listStyle}>
          {staff.map((member) => (
            <ListRow
              key={member.id}
              title={member.email}
              detail={
                member.id === viewerId
                  ? `${ROLE_LABEL[member.role]} · You`
                  : ROLE_LABEL[member.role]
              }
              action={
                member.id === viewerId || member.role === "owner" ? null : (
                  <RemoveButton label="Remove" action={removeStaff.bind(null, member.id)} />
                )
              }
            />
          ))}
        </Column>
        <SettingsForm
          title="Invite staff"
          description="They get an email to set a password and join your clinic."
          submitLabel="Send invite"
          action={inviteStaff}
        >
          {({ errors }) => (
            <Grid columns={2} s={{ columns: 1 }} gap="12">
              <Input
                id="invite-email"
                name="email"
                label="Email"
                type="email"
                required
                errorMessage={errors?.email}
              />
              <RoleSelect />
            </Grid>
          )}
        </SettingsForm>
      </Column>
    </Column>
  );
}
