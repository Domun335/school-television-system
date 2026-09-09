export default function DisplaySectionHeader({ icon: Icon, title, current, total }) {
  return (
    <div className="flex items-center justify-between bg-linear-to-r from-brand via-brand-dark to-brand-dark rounded-xl p-3.5 shadow-lg border-l-4 border-brand-light text-brand-text">
      <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
        {Icon && <Icon className="size-5" />}
        <span>{title}</span>
      </h2>
      {total > 0 && (
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-black/15">
          {current} / {total}
        </span>
      )}
    </div>
  )
}
