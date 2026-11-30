import { Column } from "@once-ui-system/core";

/** The standard Klinic surface: surface fill, 1px line, soft radius, whisper shadow. */
export function SurfaceCard({ children, className, ...rest }: React.ComponentProps<typeof Column>) {
  return (
    <Column
      className={className ? `cb-card ${className}` : "cb-card"}
      padding="24"
      gap="16"
      {...rest}
    >
      {children}
    </Column>
  );
}
