import { createElement } from 'react'
import type { HTMLAttributes } from 'react'

export type TextVariant =
  'body' | 'supporting' | 'label' | 'caption' | 'body-lg' | 'body-sm' | 'overline' | 'button' | 'code'
type TextElement = 'p' | 'span' | 'small' | 'label' | 'code'

type TextProps = HTMLAttributes<HTMLElement> & {
  as?: TextElement
  variant?: TextVariant
}

export function Text({ as = 'p', variant = 'body', className, ...props }: TextProps) {
  return createElement(as, {
    ...props,
    className: ['t2c-type', `t2c-type--${variant}`, className].filter(Boolean).join(' '),
  })
}
