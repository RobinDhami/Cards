import { describe, expect, it } from 'vitest'
import { ApiError, displayError, jsonBody, queryString } from './api'

describe('API helpers', () => {
  it('serializes JSON bodies', () => {
    expect(jsonBody({ name: 'Tap2Connect', enabled: true })).toBe('{"name":"Tap2Connect","enabled":true}')
  })

  it('builds query strings without empty values', () => {
    expect(queryString({ page: 2, search: 'NFC card', empty: '', missing: undefined, none: null }))
      .toBe('?page=2&search=NFC+card')
  })

  it('uses useful messages for known and unknown errors', () => {
    expect(displayError(new ApiError('Request failed', 400))).toBe('Request failed')
    expect(displayError(new Error('Network unavailable'))).toBe('Network unavailable')
    expect(displayError(null)).toBe('Something went wrong. Please try again.')
  })
})
