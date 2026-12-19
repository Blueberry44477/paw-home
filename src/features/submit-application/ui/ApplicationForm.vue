<script setup lang="ts">
import { ref, watch } from 'vue'
import { useForm } from 'vee-validate'
import { Loader2, Send } from '@lucide/vue'
import { toast } from 'vue-sonner'

import { useApplicationsStore } from '@/entities/application'
import type { HomeType } from '@/entities/application'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Input } from '@/shared/ui/input'

import { applicationSchema, HOME_TYPE_OPTIONS } from '../model/schema'

interface Props {
  initialTarget?: string
}

const props = withDefaults(defineProps<Props>(), {
  initialTarget: '',
})

const emit = defineEmits<{
  submitted: []
}>()

const applicationsStore = useApplicationsStore()
const isSubmitting = ref(false)

const { defineField, errors, handleSubmit, resetForm, setFieldValue } = useForm({
  validationSchema: applicationSchema,
  initialValues: {
    applicantName: '',
    email: '',
    phone: '',
    target: props.initialTarget,
    homeType: 'apartment' as HomeType,
    message: '',
  },
})

const [applicantName, applicantNameAttrs] = defineField('applicantName')
const [email, emailAttrs] = defineField('email')
const [phone, phoneAttrs] = defineField('phone')
const [target, targetAttrs] = defineField('target')
const [homeType, homeTypeAttrs] = defineField('homeType')
const [message, messageAttrs] = defineField('message')

watch(
  () => props.initialTarget,
  (nextTarget) => {
    if (nextTarget) {
      setFieldValue('target', nextTarget)
    }
  },
)

const onSubmit = handleSubmit(async (values) => {
  isSubmitting.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 450))

    applicationsStore.submitApplication({
      applicantName: values.applicantName,
      email: values.email,
      phone: values.phone,
      target: values.target,
      homeType: values.homeType,
      message: values.message,
    })

    toast.success('Application submitted!', {
      description: `Your adoption request for ${values.target} is now under review.`,
    })

    resetForm({
      values: {
        applicantName: '',
        email: '',
        phone: '',
        target: '',
        homeType: 'apartment',
        message: '',
      },
    })

    emit('submitted')
  } finally {
    isSubmitting.value = false
  }
})
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>Adoption Application</CardTitle>
      <CardDescription>
        Fill out the form below and our team will review your request.
      </CardDescription>
    </CardHeader>

    <CardContent>
      <form class="space-y-4" novalidate @submit="onSubmit">
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="applicantName" class="text-sm font-medium text-foreground">
              Full name
            </label>
            <Input
              id="applicantName"
              v-model="applicantName"
              v-bind="applicantNameAttrs"
              placeholder="e.g. Alex Petrenko"
              :aria-invalid="Boolean(errors.applicantName)"
              :disabled="isSubmitting"
            />
            <p v-if="errors.applicantName" class="text-xs text-destructive">
              {{ errors.applicantName }}
            </p>
          </div>

          <div class="space-y-1.5">
            <label for="email" class="text-sm font-medium text-foreground">
              Email
            </label>
            <Input
              id="email"
              v-model="email"
              v-bind="emailAttrs"
              type="email"
              placeholder="you@example.com"
              :aria-invalid="Boolean(errors.email)"
              :disabled="isSubmitting"
            />
            <p v-if="errors.email" class="text-xs text-destructive">
              {{ errors.email }}
            </p>
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="phone" class="text-sm font-medium text-foreground">
              Phone
            </label>
            <Input
              id="phone"
              v-model="phone"
              v-bind="phoneAttrs"
              type="tel"
              placeholder="+380 50 123 45 67"
              :aria-invalid="Boolean(errors.phone)"
              :disabled="isSubmitting"
            />
            <p v-if="errors.phone" class="text-xs text-destructive">
              {{ errors.phone }}
            </p>
          </div>

          <div class="space-y-1.5">
            <label for="homeType" class="text-sm font-medium text-foreground">
              Home type
            </label>
            <select
              id="homeType"
              v-model="homeType"
              v-bind="homeTypeAttrs"
              :disabled="isSubmitting"
              :aria-invalid="Boolean(errors.homeType)"
              class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option
                v-for="option in HOME_TYPE_OPTIONS"
                :key="option.value"
                :value="option.value"
                class="bg-background text-foreground"
              >
                {{ option.label }}
              </option>
            </select>
            <p v-if="errors.homeType" class="text-xs text-destructive">
              {{ errors.homeType }}
            </p>
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="target" class="text-sm font-medium text-foreground">
            Pet or breed
          </label>
          <Input
            id="target"
            v-model="target"
            v-bind="targetAttrs"
            placeholder="e.g. Pembroke Welsh Corgi"
            :aria-invalid="Boolean(errors.target)"
            :disabled="isSubmitting"
          />
          <p v-if="errors.target" class="text-xs text-destructive">
            {{ errors.target }}
          </p>
        </div>

        <div class="space-y-1.5">
          <label for="message" class="text-sm font-medium text-foreground">
            About your home & experience
          </label>
          <textarea
            id="message"
            v-model="message"
            v-bind="messageAttrs"
            rows="4"
            placeholder="Share a bit about your daily routine, living space, and experience with pets..."
            :aria-invalid="Boolean(errors.message)"
            :disabled="isSubmitting"
            class="flex min-h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
          />
          <p v-if="errors.message" class="text-xs text-destructive">
            {{ errors.message }}
          </p>
        </div>

        <div class="flex justify-end pt-2">
          <Button type="submit" :disabled="isSubmitting">
            <Loader2 v-if="isSubmitting" class="size-4 animate-spin" aria-hidden="true" />
            <Send v-else class="size-4" aria-hidden="true" />
            {{ isSubmitting ? 'Submitting...' : 'Submit Application' }}
          </Button>
        </div>
      </form>
    </CardContent>
  </Card>
</template>
