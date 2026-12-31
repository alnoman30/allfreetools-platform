/** Title and text for simple pages such as About or Contact. */
export function InfoPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <h1 className="section-title text-center">{title}</h1>
      <div className="mx-auto mt-6 max-w-180 space-y-4 text-muted-foreground md:text-lead [&_a]:font-medium [&_a]:text-brand-text [&_a]:underline [&_a]:underline-offset-4">
        {children}
      </div>
    </>
  );
}
