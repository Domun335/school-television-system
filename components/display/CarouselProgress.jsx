import { cn } from '@/lib/utils'

export default function CarouselProgress({ total, current }) {
  if (!total || total <= 1) return null

  return (
    <div className="flex gap-1.5 mt-auto">
      {Array.from({ length: total }, (_, idx) => (
        <div
          key={idx}
          className={cn(
            'h-1 flex-1 rounded-full transition-colors duration-300',
            idx === current ? 'bg-brand' : 'bg-white/10',
          )}
        />
      ))}
    </div>
  )
}
