import { Fragment } from 'react'

/** Splits text into words that slide up one after another. */
export default function RevealText({ text, as: Tag = 'span', className = '', delay = 0, step = 70 }) {
  const words = String(text).split(' ')
  return (
    <Tag className={`reveal ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="reveal__mask" aria-hidden="true">
            <span className="reveal__word" style={{ animationDelay: `${delay + i * step}ms` }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </Tag>
  )
}
