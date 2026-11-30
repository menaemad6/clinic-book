import { Column, Heading, Row, Text } from "@once-ui-system/core";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
};

/** The shared page title block: eyebrow, display title, copy and actions. */
export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <Row horizontal="between" vertical="end" gap="24" wrap>
      <Column gap="8" flex={1} style={{ minWidth: "16rem" }}>
        {eyebrow ? <Text className="cb-eyebrow">{eyebrow}</Text> : null}
        <Heading as="h1" textVariant="display-strong-xs">
          {title}
        </Heading>
        {description ? (
          <Text textVariant="body-default-m" onBackground="neutral-weak" className="cb-prose">
            {description}
          </Text>
        ) : null}
      </Column>
      {actions ? (
        <Row gap="12" vertical="center" wrap>
          {actions}
        </Row>
      ) : null}
    </Row>
  );
}
