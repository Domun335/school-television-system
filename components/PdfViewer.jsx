'use client'

import { useState, useEffect, useRef } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

export default function PdfViewer({ path, timePerSlide }) {
  const [numPages, setNumPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageDimensions, setPageDimensions] = useState(null)
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })
  const containerRef = useRef(null)

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        })
      }
    }

    const resizeObserver = new ResizeObserver(updateSize)
    if (containerRef.current) resizeObserver.observe(containerRef.current)

    updateSize()
    return () => resizeObserver.disconnect()
  }, [])

  function onPageLoadSuccess(page) {
    setPageDimensions({
      width: page.originalWidth,
      height: page.originalHeight,
    })
  }

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages)
  }

  useEffect(() => {
    if (!numPages || !timePerSlide) return
    const interval = setInterval(() => {
      setCurrentPage((prev) => (prev >= numPages ? 1 : prev + 1))
    }, timePerSlide * 1000)
    return () => clearInterval(interval)
  }, [numPages, timePerSlide])

  let scaleWidth = 0
  if (pageDimensions && containerSize.width > 0) {
    const availableWidth = Math.max(0, containerSize.width - 32)
    const availableHeight = Math.max(0, containerSize.height - 32)
    const scaleW = availableWidth / pageDimensions.width
    const scaleH = availableHeight / pageDimensions.height
    const finalScale = Math.min(scaleW, scaleH)
    scaleWidth = pageDimensions.width * finalScale
  }

  const safePageNumber = numPages > 0 ? Math.min(currentPage, numPages) : 1

  return (
    <div
      ref={containerRef}
      className="flex items-center justify-center w-full h-full bg-black overflow-hidden p-4"
    >
      <Document file={path} onLoadSuccess={onDocumentLoadSuccess}>
        <Page
          pageNumber={safePageNumber}
          width={scaleWidth || undefined}
          onLoadSuccess={onPageLoadSuccess}
          renderAnnotationLayer={false}
          renderTextLayer={false}
        />
      </Document>
    </div>
  )
}
