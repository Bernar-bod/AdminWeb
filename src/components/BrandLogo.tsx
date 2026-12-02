import { useState } from 'react'

/**
 * Logo de PaperControl.
 *
 * Intenta cargar `public/brand/logo.png` o `public/brand/logo.svg`.
 * Mientras el archivo no exista, muestra el monograma + texto como respaldo.
 */
const LOGO_SOURCES = ['/brand/logo.png', '/brand/logo.svg'] as const

type BrandLogoProps = {
  /** Tamaño del monograma y del texto. */
  size?: 'md' | 'lg'
  /** Muestra el texto "PaperControl" junto al monograma. */
  withText?: boolean
  className?: string
}

export default function BrandLogo({ size = 'md', withText = true, className = '' }: BrandLogoProps) {
  const [sourceIndex, setSourceIndex] = useState(0)

  const isLarge = size === 'lg'
  const boxClass = isLarge ? 'h-11 w-11 rounded-xl text-lg' : 'h-9 w-9 rounded-lg text-base'
  const textClass = isLarge ? 'text-2xl' : 'text-lg'
  const imageSource = LOGO_SOURCES[sourceIndex]
  const showImage = sourceIndex < LOGO_SOURCES.length

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {showImage ? (
        <img
          src={imageSource}
          alt="PaperControl"
          className={isLarge ? 'h-11 w-auto' : 'h-9 w-auto'}
          onError={() => setSourceIndex((index) => index + 1)}
        />
      ) : (
        <span
          aria-hidden="true"
          className={`${boxClass} flex shrink-0 items-center justify-center bg-primary font-semibold text-white`}
        >
          P
        </span>
      )}

      {withText && (
        <span className={`${textClass} font-semibold tracking-tight text-text`}>PaperControl</span>
      )}
    </div>
  )
}
