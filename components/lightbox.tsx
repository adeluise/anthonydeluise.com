'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { GalleryImage } from '../content/4rem'

type Props = {
  items: GalleryImage[]
  startIndex: number
  onClosed: () => void
}

// Gesture tuning. Swipe sideways to change image, up or down to close.
const FLICK_VELOCITY = 500 // px/s: a fast flick commits even over a short distance
const PAGE_THRESHOLD = 0.25 // share of the screen width that commits a page turn
const DISMISS_DISTANCE = 120 // px of vertical drag that closes
const EDGE_RESISTANCE = 0.2 // rubber-band past the first and last image

const EASE_OUT = [0.23, 1, 0.32, 1] as const

export function Lightbox({ items, startIndex, onClosed }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const reduceMotion = useReducedMotion()
  const [index, setIndex] = useState(startIndex)
  const [width, setWidth] = useState(() => window.innerWidth)
  const closing = useRef(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  // x: the strip of images, y: the vertical dismiss drag, fade: open/close.
  const x = useMotionValue(-startIndex * width)
  const y = useMotionValue(0)
  const fade = useMotionValue(0)
  // Linked to the drag so the backdrop is always exactly as faded as the image
  // is dismissed, including mid-gesture and when the finger reverses.
  const dragProgress = useTransform(y, (v) => Math.min(Math.abs(v) / (window.innerHeight * 0.4), 1))
  const backdropOpacity = useTransform([fade, dragProgress], ([f, p]: number[]) => f * (1 - p))
  const imageScale = useTransform(dragProgress, [0, 1], [1, 0.85])
  const chromeOpacity = useTransform([fade, dragProgress], ([f, p]: number[]) => f * (1 - Math.min(p * 3, 1)))
  const contentScale = useMotionValue(reduceMotion ? 1 : 0.98)

  const spring = (velocity = 0, fromGesture = false) => ({
    type: 'spring' as const,
    duration: 0.45,
    // Bounce only when a drag applied force; never on a button or key press.
    bounce: fromGesture && !reduceMotion ? 0.15 : 0,
    velocity,
  })

  // Open: native modal dialog (inert background, Esc, focus inside), then fade in.
  useEffect(() => {
    const dialog = dialogRef.current!
    const trigger = document.activeElement as HTMLElement | null
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    dialog.showModal()
    closeRef.current?.focus()
    animate(fade, 1, { duration: 0.25, ease: EASE_OUT })
    animate(contentScale, 1, { duration: 0.25, ease: EASE_OUT })
    return () => {
      root.style.overflow = previousOverflow
      trigger?.focus()
    }
  }, [fade, contentScale])

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth
      setWidth(w)
      x.jump(-index * w)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [index, x])

  const close = useCallback(
    (velocityY = 0) => {
      if (closing.current) return
      closing.current = true
      const finish = () => {
        dialogRef.current?.close()
        onClosed()
      }
      if (velocityY !== 0 || y.get() !== 0) {
        // Swiped away: keep going in the direction of the throw.
        const dir = Math.sign(velocityY || y.get())
        animate(fade, 0, { duration: 0.2, ease: EASE_OUT })
        animate(y, dir * window.innerHeight, { type: 'spring', duration: 0.35, bounce: 0, velocity: velocityY }).then(finish)
      } else {
        // Button, Esc or backdrop: a shorter, smaller exit than the entrance.
        animate(contentScale, reduceMotion ? 1 : 0.99, { duration: 0.15, ease: EASE_OUT })
        animate(fade, 0, { duration: 0.15, ease: EASE_OUT }).then(finish)
      }
    },
    [fade, y, contentScale, onClosed, reduceMotion]
  )

  const goTo = useCallback(
    (next: number, velocity = 0, fromGesture = false) => {
      const clamped = Math.max(0, Math.min(items.length - 1, next))
      setIndex(clamped)
      animate(x, -clamped * width, spring(velocity, fromGesture))
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items.length, width, x, reduceMotion]
  )

  // Keyboard: arrows change image (Esc is handled by the dialog's cancel event).
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') goTo(index + 1)
    else if (e.key === 'ArrowLeft') goTo(index - 1)
  }

  // --- Gesture: track the finger 1:1, then hand off to a spring on release ---
  const axis = useRef<'x' | 'y' | null>(null)
  const startX = useRef(0)
  const didPan = useRef(false)

  const onPanStart = () => {
    // Catch anything mid-flight: the image stops under the finger.
    didPan.current = true
    x.stop()
    y.stop()
    axis.current = null
    startX.current = x.get()
  }

  const onPan = (_: PointerEvent, info: PanInfo) => {
    if (closing.current) return
    if (!axis.current) axis.current = Math.abs(info.offset.x) >= Math.abs(info.offset.y) ? 'x' : 'y'
    if (axis.current === 'x') {
      const min = -(items.length - 1) * width
      let next = startX.current + info.offset.x
      if (next > 0) next *= EDGE_RESISTANCE
      else if (next < min) next = min + (next - min) * EDGE_RESISTANCE
      x.set(next)
    } else {
      y.set(info.offset.y)
    }
  }

  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    if (closing.current) return
    if (axis.current === 'x') {
      const position = -x.get() / width
      const vx = info.velocity.x
      let target: number
      if (vx < -FLICK_VELOCITY) target = Math.ceil(position)
      else if (vx > FLICK_VELOCITY) target = Math.floor(position)
      else target = Math.round(position + (info.offset.x < 0 ? 0.5 - PAGE_THRESHOLD : info.offset.x > 0 ? PAGE_THRESHOLD - 0.5 : 0))
      goTo(target, vx, true)
    } else if (axis.current === 'y') {
      const vy = info.velocity.y
      if (Math.abs(info.offset.y) > DISMISS_DISTANCE || Math.abs(vy) > FLICK_VELOCITY) close(vy)
      else animate(y, 0, spring(vy, true))
    }
    axis.current = null
  }

  const buttonClassName =
    'flex h-11 w-11 items-center justify-center rounded-full text-off-white hover:bg-off-white/10 aria-disabled:opacity-30 aria-disabled:hover:bg-transparent'

  return (
    <dialog
      ref={dialogRef}
      aria-label="Image viewer"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={onKeyDown}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 font-body backdrop:bg-transparent"
    >
      <motion.div aria-hidden className="absolute inset-0 bg-near-black" style={{ opacity: backdropOpacity }} />

      {/* The strip: every image side by side, moved as one. */}
      <motion.div
        className="absolute inset-0 flex touch-none select-none"
        style={{ x, y, opacity: fade, scale: contentScale }}
        onPointerDown={() => (didPan.current = false)}
        onPanStart={onPanStart}
        onPan={onPan}
        onPanEnd={onPanEnd}
      >
        {items.map((img, i) => (
          <motion.div
            key={img.src}
            className="flex h-full shrink-0 items-center justify-center px-4 pb-20 pt-16"
            style={{ width, scale: i === index ? imageScale : 1 }}
            aria-hidden={i !== index}
            // A tap on the empty space around the image closes; a drag never does.
            onClick={(e) => {
              if (!didPan.current && e.target === e.currentTarget) close()
            }}
          >
            <Image
              src={img.src}
              alt={img.alt}
              width={img.width}
              height={img.height}
              sizes="100vw"
              draggable={false}
              loading={Math.abs(i - index) <= 1 ? 'eager' : 'lazy'}
              // Size from the known aspect ratio, never the loaded file: with
              // w-auto the size came from whichever srcset candidate loaded, so
              // identical screenshots rendered at different sizes. 9rem is the
              // slide's pt-16 + pb-20.
              style={{ width: `min(100%, calc((100dvh - 9rem) * ${img.width / img.height}))` }}
              className="h-auto max-w-none rounded-lg"
            />
          </motion.div>
        ))}
      </motion.div>

      <motion.div style={{ opacity: chromeOpacity }}>
        <button
          type="button"
          onClick={() => close()}
          aria-label="Close"
          ref={closeRef}
          className={`absolute right-3 top-3 ${buttonClassName}`}
        >
          <X className="h-6 w-6" />
        </button>

        {/* Buttons are the single-pointer alternative to swiping. */}
        <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-4 text-off-white">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-disabled={index === 0}
            aria-label="Previous image"
            className={buttonClassName}
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <p aria-live="polite" className="min-w-[4.5rem] text-center text-sm tabular-nums">
            {index + 1} / {items.length}
          </p>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-disabled={index === items.length - 1}
            aria-label="Next image"
            className={buttonClassName}
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      </motion.div>
    </dialog>
  )
}
