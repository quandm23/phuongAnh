import { PageSection } from "@/shared/components/PageSection";

export function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-24">
      <PageSection>
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-primary">
          YOU BELONG
        </p>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Tinh Hoa Map
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
          Kiến trúc frontend đã được chuẩn bị cho Tinh Hoa Map.
        </p>
      </PageSection>
    </main>
  );
}
