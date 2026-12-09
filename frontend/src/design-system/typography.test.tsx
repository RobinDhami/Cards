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

  it('uses the page-title role by default for h1 elements', () => {
    const markup = renderToStaticMarkup(<Heading as="h1">Dashboard</Heading>)

    expect(markup).toContain('t2c-type--page-title')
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
