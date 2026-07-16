import { PageSection } from "@/shared/components/PageSection";

export function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <PageSection>
        <p className="text-body-sm font-semibold uppercase tracking-eyebrow text-primary">
          YOU BELONG
        </p>
        <h1 className="mt-6 text-h1 font-semibold tracking-title text-foreground sm:text-display">
          Tinh Hoa Map
        </h1>
        <p className="mt-4 text-body leading-7 text-muted-foreground sm:text-body-lg">
          Kiến trúc frontend đã được chuẩn bị cho Tinh Hoa Map.
        </p>
      </PageSection>
    </main>
  );
}
