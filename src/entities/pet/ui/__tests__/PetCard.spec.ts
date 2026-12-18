import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import { PetCard, type AdoptionPet } from '../..'

const samplePet: AdoptionPet = {
  id: 'pet-1',
  name: 'Milo',
  breed: 'Golden Retriever',
  age: '2 years',
  city: 'Kyiv',
  status: 'available',
  notes: 'Vaccinated and very friendly.',
  createdAt: '2026-12-01T10:00:00.000Z',
}

describe('PetCard', () => {
  it('renders pet metadata, status badge, and notes', () => {
    const wrapper = mount(PetCard, {
      props: { pet: samplePet },
    })

    expect(wrapper.text()).toContain('Milo')
    expect(wrapper.text()).toContain('Golden Retriever')
    expect(wrapper.text()).toContain('2 years')
    expect(wrapper.text()).toContain('Kyiv')
    expect(wrapper.text()).toContain('Available')
    expect(wrapper.text()).toContain('Vaccinated and very friendly.')
  })

  it('renders header-action and actions slots', () => {
    const wrapper = mount(PetCard, {
      props: { pet: { ...samplePet, status: 'pending', notes: '' } },
      slots: {
        'header-action': '<button data-test="edit-btn">Edit</button>',
        actions: '<button data-test="adopt-btn">Apply to Adopt</button>',
      },
    })

    expect(wrapper.text()).toContain('Pending')
    expect(wrapper.text()).toContain('Looking for a loving home.')
    expect(wrapper.find('[data-test="edit-btn"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="adopt-btn"]').text()).toBe('Apply to Adopt')
  })
})
