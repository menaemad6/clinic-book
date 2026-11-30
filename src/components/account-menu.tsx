"use client";

import { useId } from "react";
import { Dropdown, Icon, Option, Text } from "@once-ui-system/core";
import BoringAvatar from "boring-avatars";

import { accountLinksFor } from "@/features/auth/account-links";
import { signOut } from "@/features/auth/actions";
import type { SessionProfile } from "@/features/auth/session";
import { AVATAR_COLORS, AVATAR_VARIANT } from "@/lib/avatar";

import styles from "./account-menu.module.css";

export function AccountMenu({ profile }: { profile: SessionProfile }) {
  const menuId = useId();

  return (
    <Dropdown
      dropdownId={`account-menu-${menuId}`}
      placement="bottom-end"
      minWidth={260}
      closeAfterClick
      onSelect={(value) => {
        if (value === "signout") void signOut();
      }}
      trigger={
        <button type="button" className={styles.trigger} aria-label="Account menu">
          <BoringAvatar
            className={styles.avatar}
            name={profile.email}
            variant={AVATAR_VARIANT}
            colors={AVATAR_COLORS}
            size={40}
            title={false}
            aria-hidden="true"
          />
          <Icon name="chevronDown" size="xs" className={styles.chevron} decorative />
        </button>
      }
    >
      <div className={styles.panel}>
        <div className={styles.identity}>
          <Text textVariant="label-strong-s">{profile.name}</Text>
          <Text textVariant="body-default-s" onBackground="neutral-weak">
            {profile.email}
          </Text>
          <Text textVariant="label-default-s" onBackground="brand-medium">
            {profile.roleLabel}
          </Text>
        </div>

        <div className={styles.divider} />

        {accountLinksFor(profile).map((link) => (
          <Option
            key={link.href}
            value={link.href}
            href={link.href}
            label={link.label}
            prefix={<Icon name={link.icon} size="s" decorative />}
          />
        ))}

        <div className={styles.divider} />

        <Option
          value="signout"
          label="Sign out"
          prefix={<Icon name="logout" size="s" decorative />}
        />
      </div>
    </Dropdown>
  );
}
