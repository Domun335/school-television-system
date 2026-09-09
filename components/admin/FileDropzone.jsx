'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { UploadCloud, FileText, Image as ImageIcon, Film, X, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function FileDropzone({
  file,
  onFileSelect,
  accept,
  maxSizeMB,
  title = 'Kliknij, aby wybrać plik lub przeciągnij tutaj',
  description,
  showPreview = true,
  disabled = false,
  className,
}) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef(null)

  const previewUrl = useMemo(() => {
    if (file && showPreview && typeof window !== 'undefined' && file.type?.startsWith('image/')) {
      return URL.createObjectURL(file)
    }
    return null
  }, [file, showPreview])

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const formatFileSize = (bytes) => {
    if (!bytes && bytes !== 0) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const validateFile = (selectedFile) => {
    if (!selectedFile) return false

    if (maxSizeMB && selectedFile.size > maxSizeMB * 1024 * 1024) {
      toast.error(`Plik jest za duży. Maksymalny dozwolony rozmiar to ${maxSizeMB} MB.`)
      return false
    }

    if (accept) {
      const acceptedRules = accept.split(',').map((item) => item.trim().toLowerCase())
      const fileName = selectedFile.name.toLowerCase()
      const fileType = (selectedFile.type || '').toLowerCase()

      const isAccepted = acceptedRules.some((rule) => {
        if (rule.startsWith('.')) {
          return fileName.endsWith(rule)
        }
        if (rule.endsWith('/*')) {
          const category = rule.replace('/*', '')
          return fileType.startsWith(category)
        }
        return fileType === rule
      })

      if (!isAccepted) {
        toast.error(`Nieprawidłowy format pliku. Dozwolone: ${accept}`)
        return false
      }
    }

    return true
  }

  const handleDragEnter = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled) setIsDragging(true)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled) setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragging(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (disabled) return

    const droppedFiles = e.dataTransfer?.files
    if (droppedFiles && droppedFiles.length > 0) {
      const droppedFile = droppedFiles[0]
      if (validateFile(droppedFile)) {
        onFileSelect?.(droppedFile)
      }
    }
  }

  const handleInputChange = (e) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      if (validateFile(selectedFile)) {
        onFileSelect?.(selectedFile)
      }
    }
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  const handleRemove = (e) => {
    e.stopPropagation()
    if (disabled) return
    onFileSelect?.(null)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  const renderIcon = () => {
    const type = file?.type || ''
    const name = file?.name?.toLowerCase() || ''
    const acceptLower = (accept || '').toLowerCase()

    if (type.startsWith('image/') || acceptLower.includes('image')) {
      return <ImageIcon className="size-8 text-brand shrink-0" />
    }
    if (
      type.startsWith('video/') ||
      acceptLower.includes('video') ||
      acceptLower.includes('.mp4')
    ) {
      return <Film className="size-8 text-brand shrink-0" />
    }
    if (acceptLower.includes('csv') || name.endsWith('.csv')) {
      return <FileText className="size-8 text-brand shrink-0" />
    }
    return <UploadCloud className="size-8 text-muted-foreground shrink-0" />
  }

  return (
    <div className={cn('w-full', className)}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        disabled={disabled}
        className="hidden"
      />

      {!file ? (
        <div
          onClick={() => !disabled && inputRef.current?.click()}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          role="button"
          tabIndex={disabled ? -1 : 0}
          onKeyDown={(e) => {
            if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
          className={cn(
            'border-2 border-dashed rounded-xl p-6 sm:p-8 text-center flex flex-col items-center justify-center transition-all cursor-pointer select-none',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            isDragging
              ? 'border-brand bg-brand/10 ring-1 ring-brand/30'
              : 'border-border hover:border-brand/50 hover:bg-muted/30 bg-muted/10',
            disabled && 'opacity-50 pointer-events-none cursor-not-allowed',
          )}
        >
          <div
            className={cn(
              'size-14 rounded-full flex items-center justify-center mb-3 transition-transform duration-200',
              isDragging ? 'bg-brand/20 scale-110' : 'bg-muted',
            )}
          >
            {renderIcon()}
          </div>

          <p className="text-sm sm:text-base font-semibold text-foreground">
            {isDragging ? 'Upuść plik tutaj...' : title}
          </p>

          {description && (
            <p className="text-xs text-muted-foreground mt-1.5 max-w-sm">{description}</p>
          )}

          {maxSizeMB && (
            <span className="text-[11px] font-medium text-muted-foreground/80 mt-2 px-2 py-0.5 rounded-full bg-muted/60 border">
              Maks. {maxSizeMB} MB
            </span>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between p-3.5 rounded-xl border bg-muted/20 hover:bg-muted/30 transition-colors animate-in fade-in">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Podgląd pliku"
                className="size-12 rounded-lg object-cover border shrink-0 bg-background"
              />
            ) : (
              <div className="size-12 rounded-lg bg-muted flex items-center justify-center shrink-0 border">
                {renderIcon()}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold truncate text-foreground">{file.name}</p>
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
              </div>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                {formatFileSize(file.size)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => !disabled && inputRef.current?.click()}
              disabled={disabled}
              className="text-xs h-8 cursor-pointer"
            >
              Zmień
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handleRemove}
              disabled={disabled}
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
              title="Usuń plik"
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
