import { createElement } from 'react'
import type { HTMLAttributes } from 'react'

export type HeadingVariant = 'display' | 'page-title' | 'section-title' | 'card-title' | 'h1' | 'h2' | 'h3' | 'h4'
type HeadingElement = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  as?: HeadingElement
  variant?: HeadingVariant
}

export function Heading({
  as = 'h2',
  variant = as === 'h1' ? 'page-title' : 'section-title',
  className,
  ...props
}: HeadingProps) {
  return createElement(as, {
    ...props,
    className: ['t2c-type', `t2c-type--${variant}`, className].filter(Boolean).join(' '),
  })
}
