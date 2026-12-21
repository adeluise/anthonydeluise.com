import type { Metadata } from 'next'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { Gallery } from '../../components/gallery'
import styles from './4rem.module.css'
import {
  title,
  meta,
  sections,
  images,
  bento,
  mobileFeature,
  mobileFooter,
  mobileStrip,
  type RichText,
} from '../../content/4rem'

// Unlisted: not linked from the homepage or nav, and kept out of search engines.
const description = 'A physical iPhone lock I designed and built in 2024 to stop doomscrolling in bed.'

export const metadata: Metadata = {
  title: '4rem — Anthony DeLuise',
  description,
  openGraph: { title: '4rem — Anthony DeLuise', description, type: 'article' },
  robots: { index: false, follow: false },
}

// Same link style as the homepage.
const linkClassName =
  'whitespace-nowrap underline underline-offset-2 decoration-cornflower decoration-2 text-near-black dark:text-off-white hover:text-cornflower relative overflow-hidden before:absolute before:left-0 before:right-0 before:top-1 before:bottom-1 before:bg-cornflower before:bg-opacity-20 before:scale-x-0 before:origin-left hover:before:scale-x-100 before:transition-transform before:duration-300 before:ease-out'

const textClassName = 'text-near-black dark:text-off-white'

// Entrance stagger: gaps shrink (100ms, then 80ms) so it reads as one wave.
const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties

function Rich({ content }: { content: RichText }) {
  return (
    <>
      {content.map((segment, i) =>
        typeof segment === 'string' ? (
          segment
        ) : (
          <Link key={i} href={segment.href} className={linkClassName} target="_blank" rel="noopener noreferrer">
            {segment.text}
          </Link>
        )
      )}
    </>
  )
}

export default function FourRem() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 font-body transition-colors duration-200">
      <main className="max-w-3xl mx-auto">
        <div className="text-left">
          <h1 className={`${styles.enter} font-heading text-4xl sm:text-5xl sm:tracking-tight lg:text-6xl ${textClassName}`}>{title}</h1>
          <div className={styles.enter} style={delay(100)}>
            {meta.map((paragraph, i) => (
              <p key={i} className={`mt-4 ${textClassName}`}>
                <Rich content={paragraph} />
              </p>
            ))}
          </div>
        </div>

        <div className={`${styles.enter} mt-12`} style={delay(180)}>
          <Gallery images={images} bento={bento} mobileFeature={mobileFeature} mobileStrip={mobileStrip} mobileFooter={mobileFooter} />
        </div>

        {sections.map((section) => (
          <section key={section.title} className="mt-12 text-left">
            <h2 className={`font-heading text-2xl sm:text-3xl tracking-tight ${textClassName}`}>{section.title}</h2>
            {section.blocks.map((block, i) => {
              if (block.type === 'p') {
                return (
                  <p key={i} className={`mt-4 ${textClassName}`}>
                    <Rich content={block.content} />
                  </p>
                )
              }
              // A list right after a paragraph sits close to it, like on the homepage.
              const followsParagraph = i > 0 && section.blocks[i - 1].type === 'p'
              return (
                <ul key={i} className={`${followsParagraph ? 'mt-2' : 'mt-4'} list-disc list-inside ${textClassName}`}>
                  {block.items.map((item, j) => (
                    <li key={j}>
                      <Rich content={item} />
                    </li>
                  ))}
                </ul>
              )
            })}
          </section>
        ))}

      </main>
    </div>
  )
}
