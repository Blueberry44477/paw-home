import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { toTypedSchema } from '../toTypedSchema'

const schema = toTypedSchema(
  z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Too short')
      .regex(/^[a-z ]+$/i, 'Letters only'),
    contact: z.object({ city: z.string().min(1, 'City is required') }),
  }),
)

describe('toTypedSchema', () => {
  it('returns the parsed output when values are valid', async () => {
    const result = await schema.parse({ name: '  Milo ', contact: { city: 'Kyiv' } })

    expect(result.errors).toEqual([])
    expect(result.value).toEqual({ name: 'Milo', contact: { city: 'Kyiv' } })
  })

  it('groups every message under its dotted field path', async () => {
    const result = await schema.parse({ name: '1', contact: { city: '' } })

    expect(result.value).toBeUndefined()
    expect(result.errors).toEqual([
      { path: 'name', errors: ['Too short', 'Letters only'] },
      { path: 'contact.city', errors: ['City is required'] },
    ])
  })
})
