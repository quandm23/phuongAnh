import type { ChildrenProps } from "@/types/app";

export function PageSection({ children }: ChildrenProps) {
  return <section className="max-w-2xl text-center">{children}</section>;
}
