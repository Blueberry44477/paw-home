<script setup lang="ts">
import { computed, watch } from 'vue'
import { useForm } from 'vee-validate'
import { Loader2, Send } from '@lucide/vue'
import { toast } from 'vue-sonner'

import { useApplicationsStore } from '@/entities/application'
import type { HomeType } from '@/entities/application'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'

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

const { defineField, errors, handleSubmit, isSubmitting, meta, resetForm, setFieldValue } = useForm(
  {
    validationSchema: applicationSchema,
    initialValues: {
      applicantName: '',
      email: '',
      phone: '',
      target: props.initialTarget,
      homeType: 'apartment' as HomeType,
      message: '',
    },
  },
)

const [applicantName, applicantNameAttrs] = defineField('applicantName')
const [email, emailAttrs] = defineField('email')
const [phone, phoneAttrs] = defineField('phone')
const [target, targetAttrs] = defineField('target')
const [homeType] = defineField('homeType')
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
})

defineExpose({
  isDirty: computed(() => meta.value.dirty),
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
            <Label for="applicantName">Full name</Label>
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
            <Label for="email">Email</Label>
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
            <Label for="phone">Phone</Label>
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
            <Label for="homeType">Home type</Label>
            <Select
              :model-value="homeType"
              :disabled="isSubmitting"
              @update:model-value="(val) => (homeType = val as HomeType)"
            >
              <SelectTrigger
                id="homeType"
                class="w-full"
                :aria-invalid="Boolean(errors.homeType)"
              >
                <SelectValue placeholder="Select home type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in HOME_TYPE_OPTIONS"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
            <p v-if="errors.homeType" class="text-xs text-destructive">
              {{ errors.homeType }}
            </p>
          </div>
        </div>

        <div class="space-y-1.5">
          <Label for="target">Pet or breed</Label>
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
          <Label for="message">About your home & experience</Label>
          <Textarea
            id="message"
            v-model="message"
            v-bind="messageAttrs"
            rows="4"
            placeholder="Share a bit about your daily routine, living space, and experience with pets..."
            :aria-invalid="Boolean(errors.message)"
            :disabled="isSubmitting"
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
