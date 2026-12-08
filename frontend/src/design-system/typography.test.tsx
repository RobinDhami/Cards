import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Heading } from './Heading'
import { Text } from './Text'

describe('typography primitives', () => {
  it('keeps heading semantics independent from its visual variant', () => {
    const markup = renderToStaticMarkup(
      <Heading as="h2" variant="h4">
        Section title
      </Heading>,
    )

    expect(markup).toContain('<h2')
    expect(markup).toContain('t2c-type--h4')
  })

  it('renders a semantic text element with its requested role', () => {
    const markup = renderToStaticMarkup(
      <Text as="small" variant="caption">
        Updated now
      </Text>,
    )

    expect(markup).toContain('<small')
    expect(markup).toContain('t2c-type--caption')
  })
})
