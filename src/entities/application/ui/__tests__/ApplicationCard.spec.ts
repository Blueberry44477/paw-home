import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import { ApplicationCard, type AdoptionApplication } from '../..'

const sampleApplication: AdoptionApplication = {
  id: 'app-1',
  applicantName: 'Olena Koval',
  email: 'olena@example.com',
  phone: '+380671234567',
  target: 'Milo (Golden Retriever)',
  homeType: 'apartment',
  message: 'Live near a large park.',
  status: 'pending',
  createdAt: '2026-12-10T14:20:00.000Z',
}

describe('ApplicationCard', () => {
  it('renders applicant info, target, status badge, and message', () => {
    const wrapper = mount(ApplicationCard, {
      props: { application: sampleApplication },
    })

    expect(wrapper.text()).toContain('Milo (Golden Retriever)')
    expect(wrapper.text()).toContain('Under Review')
    expect(wrapper.text()).toContain('Olena Koval')
    expect(wrapper.text()).toContain('olena@example.com')
    expect(wrapper.text()).toContain('+380671234567')
    expect(wrapper.text()).toContain('Apartment with park nearby')
    expect(wrapper.text()).toContain('Live near a large park.')
  })

  it('renders header-action and actions slots', () => {
    const wrapper = mount(ApplicationCard, {
      props: { application: { ...sampleApplication, status: 'approved' } },
      slots: {
        'header-action': '<span data-test="extra">Extra</span>',
        actions: '<button data-test="cancel-btn">Cancel</button>',
      },
    })

    expect(wrapper.text()).toContain('Approved')
    expect(wrapper.find('[data-test="extra"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="cancel-btn"]').text()).toBe('Cancel')
  })
})
