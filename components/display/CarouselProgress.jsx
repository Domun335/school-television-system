export default function CarouselProgress({ total, current }) {
  if (!total || total <= 1) return null

  return (
    <div className="flex gap-1.5 mt-auto">
      {Array.from({ length: total }, (_, idx) => (
        <div
          key={idx}
          className={`h-1 flex-1 rounded-full transition-all duration-500 ${
            idx === current
              ? 'bg-linear-to-r from-brand to-brand-light shadow-sm shadow-brand'
              : 'bg-gray-800'
          }`}
        />
      ))}
    </div>
  )
}
