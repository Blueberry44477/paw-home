import type { TypedSchema, TypedSchemaError } from 'vee-validate'
import type { z } from 'zod'

/**
 * Lets vee-validate use a Zod 4 schema.
 *
 * `@vee-validate/zod` only supports Zod 3, which has an open high-severity advisory
 * (GHSA-mrhx-c7xc-m3w5, fixed in Zod 4.6.6), so we adapt Zod 4 ourselves.
 */
export function toTypedSchema<TSchema extends z.ZodType>(
  schema: TSchema,
): TypedSchema<z.input<TSchema>, z.output<TSchema>> {
  return {
    __type: 'VVTypedSchema',

    async parse(values) {
      const result = await schema.safeParseAsync(values)
      if (result.success) {
        return { value: result.data, errors: [] }
      }

      // vee-validate expects one entry per field path with all of its messages.
      const messagesByPath = new Map<string, string[]>()
      for (const issue of result.error.issues) {
        const path = issue.path.map(String).join('.')
        messagesByPath.set(path, [...(messagesByPath.get(path) ?? []), issue.message])
      }

      const errors: TypedSchemaError[] = [...messagesByPath].map(([path, messages]) => ({
        path,
        errors: messages,
      }))
      return { errors }
    },
  }
}
