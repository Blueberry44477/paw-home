import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'

import type { HomeType } from '@/entities/application'

export const HOME_TYPE_OPTIONS: Array<{ value: HomeType; label: string }> = [
  { value: 'apartment', label: 'Apartment with park nearby' },
  { value: 'house-with-yard', label: 'House with fenced yard' },
  { value: 'suburban', label: 'Suburban home' },
]

export const applicationSchema = toTypedSchema(
  z.object({
    applicantName: z
      .string()
      .trim()
      .min(2, 'Please enter your full name (at least 2 characters).')
      .max(80, 'Name must be 80 characters or fewer.'),
    email: z.string().trim().email('Please enter a valid email address.'),
    phone: z
      .string()
      .trim()
      .min(7, 'Please enter a valid phone number.')
      .max(25, 'Phone number is too long.')
      .regex(/^[+\d\s\-()]+$/, 'Use only digits, spaces, +, -, or parentheses.'),
    target: z
      .string()
      .trim()
      .min(2, 'Please specify the pet or breed you want to adopt.')
      .max(100, 'Target name must be 100 characters or fewer.'),
    homeType: z.enum(['apartment', 'house-with-yard', 'suburban'], {
      message: 'Please select your home type.',
    }),
    message: z
      .string()
      .trim()
      .min(10, 'Tell us a bit more about your home (at least 10 characters).')
      .max(600, 'Message must be 600 characters or fewer.'),
  }),
)
