'use client'

export default function Home() {
  const googleSlidesId = '1uGyf5mgftcQtgpUxcXdSfFiMjN6Os3q3iux2XnWxNj4'

  const delayMs = 5000

  const embedUrl = `https://docs.google.com/presentation/d/${googleSlidesId}/embed?start=true&loop=true&delayms=${delayMs}&rm=minimal`

  return (
    <iframe
      src={embedUrl}
      className="w-full h-full bg-transparent"
      allowFullScreen
      title="Prezentacja Google Slides"
    />
  )
}
