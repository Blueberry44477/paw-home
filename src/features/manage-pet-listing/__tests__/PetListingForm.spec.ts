import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { toast } from 'vue-sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { usePetsStore } from '@/entities/pet'

import { PetListingForm } from '..'

vi.mock('vue-sonner', () => ({
  toast: Object.assign(vi.fn<() => void>(), {
    success: vi.fn<() => void>(),
    error: vi.fn<() => void>(),
  }),
}))

function mountForm(props: InstanceType<typeof PetListingForm>['$props'] = {}) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const wrapper = mount(PetListingForm, {
    props: { saveDelay: 0, ...props },
    global: { plugins: [pinia] },
    attachTo: document.body,
  })
  return { wrapper, store: usePetsStore() }
}

async function fill(
  wrapper: ReturnType<typeof mountForm>['wrapper'],
  values: Record<string, string>,
) {
  for (const [field, value] of Object.entries(values)) {
    await wrapper.get(`[name="${field}"]`).setValue(value)
  }
}

describe('PetListingForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    document.body.innerHTML = ''
  })

  it('creates a listing from valid input', async () => {
    const { wrapper, store } = mountForm()
    const countBefore = store.petsCount

    await fill(wrapper, {
      name: ' Charlie ',
      breed: 'Border Collie',
      age: '1 year',
      city: 'Kharkiv',
    })
    await wrapper.get('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.emitted('saved')).toHaveLength(1))
    expect(store.petsCount).toBe(countBefore + 1)
    expect(store.pets[0]).toMatchObject({ name: 'Charlie', status: 'available', notes: '' })
    expect(toast.success).toHaveBeenCalledWith('Listing created', { description: 'Charlie' })
    expect(wrapper.get<HTMLInputElement>('[name="name"]').element.value).toBe('')
  })

  it('shows inline errors, focuses the first one and does not save invalid data', async () => {
    const { wrapper, store } = mountForm()
    const countBefore = store.petsCount

    await fill(wrapper, { breed: 'Pug' })
    await wrapper.get('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.text()).toContain('Name is required'))
    expect(wrapper.text()).toContain('City is required')
    const nameInput = wrapper.get('[name="name"]')
    expect(nameInput.attributes('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(nameInput.element)
    expect(store.petsCount).toBe(countBefore)
    expect(wrapper.emitted('saved')).toBeUndefined()
  })

  it('exposes isDirty for the unsaved-changes guard', async () => {
    const { wrapper } = mountForm()
    expect(wrapper.vm.isDirty).toBe(false)

    await fill(wrapper, { city: 'Lviv' })
    await vi.waitFor(() => expect(wrapper.vm.isDirty).toBe(true))
  })

  it('edits an existing pet', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const pet = usePetsStore().pets[0]!
    const wrapper = mount(PetListingForm, {
      props: { pet, saveDelay: 0 },
      global: { plugins: [pinia] },
    })

    expect(wrapper.get<HTMLInputElement>('[name="name"]').element.value).toBe(pet.name)
    expect(wrapper.get('button[type="submit"]').text()).toBe('Save changes')

    await fill(wrapper, { city: 'Dnipro' })
    await wrapper.get('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.emitted('saved')).toHaveLength(1))
    expect(usePetsStore().getPetById(pet.id)?.city).toBe('Dnipro')
    expect(toast.success).toHaveBeenCalledWith('Changes saved', { description: pet.name })
    expect(wrapper.vm.isDirty).toBe(false)
  })

  it('disables the form actions while saving', async () => {
    const { wrapper } = mountForm({ saveDelay: 50 })

    await fill(wrapper, { name: 'Rex', breed: 'Boxer', age: '4 years', city: 'Odesa' })
    await wrapper.get('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.get('form').attributes('aria-busy')).toBe('true'))
    expect(wrapper.get('button[type="submit"]').attributes('disabled')).toBeDefined()
    const cancelButton = wrapper.findAll('button').find((button) => button.text() === 'Cancel')
    expect(cancelButton?.attributes('disabled')).toBeDefined()

    await vi.waitFor(() => expect(wrapper.emitted('saved')).toHaveLength(1))
    expect(wrapper.get('button[type="submit"]').attributes('disabled')).toBeUndefined()
  })
})
