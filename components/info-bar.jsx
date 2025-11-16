'use client'

import { useState, useEffect } from 'react'

export default function InfoBar() {
  const [date, setDate] = useState(() => new Date())

  useEffect(() => {
    const interval = setInterval(() => {
      setDate(new Date())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <section className="absolute bottom-0 w-full h-40 bg-black text-white flex items-center justify-between px-16">
      <div className="">
        {date.getDate() <= 9 ? '0' + date.getDate() : date.getDate()}.
        {date.getMonth() <= 9 ? '0' + date.getMonth() : date.getMonth()}.
        {date.getFullYear()}
      </div>

      <div className="">
        {date.getHours() <= 9 ? '0' + date.getHours() : date.getHours()}:
        {date.getMinutes() <= 9 ? '0' + date.getMinutes() : date.getMinutes()}:
        {date.getSeconds() <= 9 ? '0' + date.getSeconds() : date.getSeconds()}
      </div>

      <div className="">Szczęśliwy numerek: ??</div>
    </section>
  )
}
