export function AuthShell({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[70svh] items-center justify-center bg-muted px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-sm">
        <h1 className="text-4xl font-medium">{title}</h1>
        {description && <p className="mb-6 mt-2 text-sm text-muted-foreground">{description}</p>}
        {children}
      </div>
    </div>
  )
}
