import { Column, Grid, Row, Skeleton } from "@once-ui-system/core";
import type { ComponentProps } from "react";

import authStyles from "./auth-shell.module.css";

type SkeletonWidth = ComponentProps<typeof Skeleton>["width"];
type SkeletonHeight = ComponentProps<typeof Skeleton>["height"];
type SkeletonRadius = ComponentProps<typeof Skeleton>["radius"];

export function SkeletonBlock({
  width = "100%",
  height = 16,
  radius = "xs",
}: {
  width?: SkeletonWidth;
  height?: SkeletonHeight;
  radius?: SkeletonRadius;
}) {
  return <Skeleton shape="block" width={width} height={height} radius={radius} />;
}

export function SkeletonCircle({ size = 32 }: { size?: number }) {
  return <Skeleton shape="block" width={size} height={size} radius="full" />;
}

export function SkeletonText({
  lines = 2,
  width = "100%",
  lastWidth = "72%",
}: {
  lines?: number;
  width?: SkeletonWidth;
  lastWidth?: SkeletonWidth;
}) {
  return (
    <Column gap="8" fillWidth>
      {Array.from({ length: lines }).map((_, index) => (
        <SkeletonBlock
          key={index}
          width={index === lines - 1 && lines > 1 ? lastWidth : width}
          height={14}
        />
      ))}
    </Column>
  );
}

export function PageHeaderSkeleton({ actions = false }: { actions?: boolean }) {
  return (
    <Row horizontal="between" vertical="end" gap="24" wrap>
      <Column gap="8" flex={1} style={{ minWidth: "16rem" }}>
        <SkeletonBlock width={90} height={12} />
        <SkeletonBlock width="58%" height={34} radius="s" />
        <SkeletonBlock width="82%" height={16} />
      </Column>
      {actions ? <SkeletonBlock width={164} height={40} radius="m" /> : null}
    </Row>
  );
}

export function CardSkeleton({
  lines = 2,
  media = false,
}: {
  lines?: number;
  media?: boolean;
}) {
  return (
    <Column className="cb-card" padding="24" gap="16">
      {media ? <SkeletonBlock height={180} radius="m" /> : null}
      <SkeletonBlock width="55%" height={20} radius="s" />
      <SkeletonText lines={lines} />
    </Column>
  );
}

export function ListRowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <Column className="cb-card" gap="0">
      {Array.from({ length: rows }).map((_, index) => (
        <Row
          key={index}
          paddingY="16"
          paddingX="16"
          gap="16"
          vertical="center"
          borderTop={index === 0 ? undefined : "neutral-alpha-weak"}
        >
          <SkeletonBlock width={56} height={14} />
          <Column gap="8" flex={1}>
            <SkeletonBlock width="38%" height={14} />
            <SkeletonBlock width="58%" height={11} />
          </Column>
          <SkeletonBlock width={84} height={24} radius="full" />
        </Row>
      ))}
    </Column>
  );
}

export function FormCardSkeleton({ fields = 2 }: { fields?: number }) {
  return (
    <Column className="cb-card" padding="24" gap="20">
      <SkeletonBlock width="34%" height={24} radius="s" />
      <SkeletonText lines={2} />
      <Grid columns={2} s={{ columns: 1 }} gap="16">
        {Array.from({ length: fields }).map((_, index) => (
          <Column key={index} gap="8">
            <SkeletonBlock width={110} height={12} />
            <SkeletonBlock height={44} radius="m" />
          </Column>
        ))}
      </Grid>
      <SkeletonBlock width={148} height={40} radius="m" />
    </Column>
  );
}

export function AuthShellSkeleton({
  size = "auth",
  children,
}: {
  size?: "auth" | "form" | "wide";
  children?: React.ReactNode;
}) {
  return (
    <div className={authStyles.page} aria-busy="true" aria-label="Loading page">
      <div className={authStyles.ambient} aria-hidden="true" />
      <div className={authStyles.brand}>
        <SkeletonBlock width={124} height={32} radius="s" />
      </div>
      <main className={authStyles.main}>
        <div
          className={`${authStyles.card} ${size === "form" ? authStyles.form : ""} ${
            size === "wide" ? authStyles.wide : ""
          }`}
        >
          <header className={authStyles.header}>
            <SkeletonBlock width="72%" height={38} radius="s" />
            <SkeletonBlock width="92%" height={16} />
            <SkeletonBlock width="64%" height={16} />
          </header>
          <div className={authStyles.body}>
            {children ?? (
              <Column gap="16">
                <SkeletonBlock height={48} radius="m" />
                <SkeletonBlock height={48} radius="m" />
                {size === "wide" ? <SkeletonBlock height={128} radius="m" /> : null}
                <SkeletonBlock height={52} radius="m" />
              </Column>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
