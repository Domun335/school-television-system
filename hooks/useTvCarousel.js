'use client'

import { useState, useEffect } from 'react'

export function useTvCarousel(itemsCount, intervalMs = 8000, fadeMs = 350) {
  const [index, setIndex] = useState(0)
  const [fade, setFade] = useState(true)

  const currentIndex = itemsCount > 0 ? index % itemsCount : 0

  useEffect(() => {
    if (!itemsCount || itemsCount <= 1) return

    let timeoutId = null

    const intervalId = setInterval(() => {
      setFade(false)
      timeoutId = setTimeout(() => {
        setIndex((prev) => (prev + 1) % itemsCount)
        setFade(true)
      }, fadeMs)
    }, intervalMs)

    return () => {
      clearInterval(intervalId)
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
    }
  }, [itemsCount, intervalMs, fadeMs])

  return {
    currentIndex,
    fade: itemsCount <= 1 ? true : fade,
  }
}
