'use client'

import { useState, useEffect, useRef } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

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
    const scaleW = containerSize.width / pageDimensions.width
    const scaleH = containerSize.height / pageDimensions.height
    const finalScale = Math.min(scaleW, scaleH)
    scaleWidth = pageDimensions.width * finalScale
  }

  return (
    <div
      ref={containerRef}
      className="flex items-center justify-center w-full h-full bg-black overflow-hidden p-4"
    >
      <Document file={path} onLoadSuccess={onDocumentLoadSuccess}>
        <Page
          pageNumber={currentPage}
          width={scaleWidth || undefined}
          onLoadSuccess={onPageLoadSuccess}
          renderAnnotationLayer={false}
          renderTextLayer={false}
        />
      </Document>
    </div>
  )
}
