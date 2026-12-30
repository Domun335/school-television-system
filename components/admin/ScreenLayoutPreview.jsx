import { ScrollText, Tv } from 'lucide-react'

const contentLabels = {
  announcement: 'Ogłoszenia',
  substitutions: 'Zastępstwa',
  gallery: 'Galeria',
  iframe: 'Strona internetowa',
  presentation: 'Prezentacja PDF',
  image: 'Obraz / plakat',
  video: 'Film wideo',
}

export default function ScreenLayoutPreview({
  left,
  center,
  right,
  colorTheme,
  showNewsTicker,
  luckyNumber,
}) {
  const panels = [
    { position: 'Lewa', content: left },
    { position: 'Środek', content: center },
    { position: 'Prawa', content: right },
  ].filter(({ content }) => contentLabels[content])

  // Use the TV panel width limits relative to a 1920px screen.
  const widths = panels.length === 1
    ? { center: 'w-2/3', side: 'w-[47%]' }
    : { center: 'flex-1', side: 'w-[26%]' }

  return (
    <figure
      data-theme={colorTheme}
      className="@container flex aspect-video w-full flex-col overflow-hidden
        rounded-lg border border-zinc-800 bg-[#090b10] text-white"
    >
      <figcaption className="flex items-center justify-between gap-2 border-b border-white/10
        px-[3%] py-[1.5%] text-[clamp(0.6875rem,2.8cqw,0.875rem)] font-semibold text-zinc-300">
        <span className="flex items-center gap-1.5">
          <Tv className="size-[clamp(0.875rem,3.8cqw,1.25rem)] text-brand" />
          Podgląd TV
        </span>
        <span className="text-zinc-400">16:9</span>
      </figcaption>

      <div className="flex min-h-0 flex-1 items-stretch justify-center gap-[2%] p-[2.5%]">
        {panels.map(({ position, content }) => (
          <div
            key={position}
            role="group"
            aria-label={position}
            className={`flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-md
              border border-brand/45 bg-[#121621] px-[1%] text-center ${
                position === 'Środek' ? widths.center : widths.side
              }`}
          >
            <span className="text-[clamp(0.6875rem,2.65cqw,0.875rem)] font-medium text-brand">
              {position}
            </span>
            <span className="max-w-full break-words text-[clamp(0.75rem,4cqw,1.375rem)]
              leading-tight font-semibold">
              {contentLabels[content]}
            </span>
          </div>
        ))}
        {panels.length === 0 && (
          <p className="self-center text-[clamp(0.75rem,3.2cqw,1rem)] text-zinc-300">
            Brak aktywnych paneli
          </p>
        )}
      </div>

      <div className="flex shrink-0 flex-col border-t border-brand/30
        text-[clamp(0.625rem,2.65cqw,0.875rem)]">
        {showNewsTicker && (
          <div className="flex items-center gap-1.5 bg-brand/15 px-[3%] py-[1%] font-semibold text-brand">
            <ScrollText className="size-[clamp(0.75rem,3.2cqw,1rem)]" />
            Pasek wiadomości
          </div>
        )}
        {luckyNumber > 0 && (
          <p className="px-2.5 py-1 text-right text-zinc-300">
            Szczęśliwy numerek <span className="ml-1 font-bold text-brand">{luckyNumber}</span>
          </p>
        )}
      </div>
    </figure>
  )
}
