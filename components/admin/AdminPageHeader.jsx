export default function AdminPageHeader({ title, description, actions, icon: Icon }) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b">
      <div className="min-w-0 flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
          {Icon && <Icon className="size-6 text-brand shrink-0" />}
          <span className="truncate">{title}</span>
        </h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
      )}
    </header>
  )
}
