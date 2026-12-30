export default function DisplaySectionHeader({ icon: Icon, title, current, total }) {
  return (
    <div className="flex items-center justify-between gap-3 bg-[#121621] border border-white/10 rounded-xl px-4 py-3">
      <h2 className="flex items-center gap-3 text-xl font-bold tracking-tight text-white min-w-0">
        {Icon && (
          <span className="size-9 rounded-lg bg-brand text-brand-text flex items-center justify-center shrink-0">
            <Icon className="size-5" />
          </span>
        )}
        <span className="truncate">{title}</span>
      </h2>
      {total > 1 && (
        <span className="font-mono tabular-nums text-xs font-semibold px-2.5 py-1 rounded-full bg-white/10 text-zinc-200 shrink-0">
          {current} / {total}
        </span>
      )}
    </div>
  )
}
