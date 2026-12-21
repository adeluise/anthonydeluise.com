'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Lightbox } from './lightbox'
import type { GalleryImage } from '../content/4rem'

type Props<K extends string> = {
  images: Record<K, GalleryImage>
  bento: {
    feature: K
    pair: [K, K]
    tallRight: K
    bottomRight: K
    row: [K, K, K]
  }
  mobileFeature: K
  mobileFooter: K
  mobileStrip: K[]
}

// Lifts images off the page: a dark shadow in light mode, a light glow in dark
// mode. The 1px ring keeps edges crisp where the image matches the background.
const surfaceClassName =
  'rounded-lg overflow-hidden shadow-[0_0_0_1px_rgba(26,26,26,0.06),0_2px_4px_rgba(26,26,26,0.06),0_8px_24px_-4px_rgba(26,26,26,0.14)] dark:shadow-[0_0_0_1px_rgba(232,232,232,0.12),0_8px_24px_-4px_rgba(232,232,232,0.12)]'

// `fill` crops the image to fill its box (used for the bottom-right photo so
// the bento's columns line up).
function Tile({
  img,
  onOpen,
  sizes,
  fill = false,
  className = '',
}: {
  img: GalleryImage
  onOpen: () => void
  sizes: string
  fill?: boolean
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`View larger: ${img.alt}`}
      className={`block w-full cursor-zoom-in focus-visible:outline-offset-4 ${surfaceClassName} ${fill ? 'relative' : ''} ${className}`}
    >
      {fill ? (
        <Image src={img.src} alt={img.alt} fill sizes={sizes} className="object-cover" />
      ) : (
        <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes={sizes} className="block w-full h-auto" />
      )}
    </button>
  )
}

export function Gallery<K extends string>({ images, bento, mobileFeature, mobileStrip, mobileFooter }: Props<K>) {
  const keys = Object.keys(images) as K[]
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const tile = (id: K, sizes: string, extra: { fill?: boolean; className?: string } = {}) => (
    <Tile key={id} img={images[id]} onOpen={() => setOpenIndex(keys.indexOf(id))} sizes={sizes} {...extra} />
  )
  const third = '(min-width: 768px) 248px, 33vw'

  return (
    <>
      {/* Desktop: bento grid. See `bento` in content/4rem.ts to rearrange. */}
      <div className="hidden sm:block">
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2 flex flex-col gap-4">
            {tile(bento.feature, '(min-width: 768px) 504px, 66vw')}
            <div className="grid grid-cols-2 gap-4">
              {tile(bento.pair[0], third)}
              {tile(bento.pair[1], third)}
            </div>
          </div>
          <div className="flex flex-col gap-4">
            {tile(bento.tallRight, third)}
            {tile(bento.bottomRight, third, { fill: true, className: 'flex-1 min-h-[8rem]' })}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4">{bento.row.map((id) => tile(id, third))}</div>
      </div>

      {/* Mobile: feature photo, a swipeable strip, then a closing photo. Two screens fit, and the
          third always peeks 24px past the edge so it reads as scrollable. */}
      <div className="sm:hidden">
        {tile(mobileFeature, '100vw')}
        <div className="mt-1 -mx-4 px-4 py-3 flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-px-4">
          {mobileStrip.map((id) => (
            <div key={id} className="shrink-0 w-[calc((100%-2rem)/2)] snap-start">
              {tile(id, '45vw')}
            </div>
          ))}
        </div>
        <div className="mt-1">{tile(mobileFooter, '100vw')}</div>
      </div>

      {openIndex !== null && (
        <Lightbox items={keys.map((k) => images[k])} startIndex={openIndex} onClosed={() => setOpenIndex(null)} />
      )}
    </>
  )
}
