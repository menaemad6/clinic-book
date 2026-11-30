import { Heading, Text } from "@once-ui-system/core";

import styles from "./SectionHeader.module.css";

export type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  description?: string;
  id?: string;
  align?: "center" | "start";
  tone?: "default" | "onSolid";
  className?: string;
};

export function SectionHeader({
  eyebrow,
  title,
  description,
  id,
  align = "center",
  tone = "default",
  className,
}: SectionHeaderProps) {
  return (
    <header
      className={[
        styles.header,
        align === "start" ? styles.start : styles.center,
        tone === "onSolid" ? styles.onSolid : "",
        className ?? "",
      ]
        .join(" ")
        .trim()}
    >
      <Text className={`cb-eyebrow ${styles.eyebrow}`}>{eyebrow}</Text>
      <Heading as="h2" id={id} textVariant="display-strong-s" className={styles.title}>
        {title}
      </Heading>
      {description ? (
        <Text
          textVariant="body-default-l"
          onBackground={tone === "onSolid" ? undefined : "neutral-weak"}
          className={`cb-prose ${styles.description}`}
        >
          {description}
        </Text>
      ) : null}
    </header>
  );
}
