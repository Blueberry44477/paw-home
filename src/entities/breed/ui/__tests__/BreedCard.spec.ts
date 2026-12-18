import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import { BreedCard, type Breed } from '../..'

const sampleBreed: Breed = {
  id: 'breed-1',
  name: 'Golden Retriever',
  description: 'Friendly, intelligent, and devoted family companion.',
  lifeExpectancy: { min: 10, max: 12 },
  maleWeight: { min: 29, max: 34 },
  femaleWeight: { min: 25, max: 29 },
  hypoallergenic: false,
  groupId: 'group-sporting',
}

describe('BreedCard', () => {
  it('renders breed details, group badge, and formatted ranges', () => {
    const wrapper = mount(BreedCard, {
      props: {
        breed: sampleBreed,
        groupName: 'Sporting',
      },
    })

    expect(wrapper.text()).toContain('Golden Retriever')
    expect(wrapper.text()).toContain('Sporting')
    expect(wrapper.text()).toContain('Friendly, intelligent, and devoted family companion.')
    expect(wrapper.text()).toContain('10–12 years')
    expect(wrapper.text()).toContain('25–34 kg')
    expect(wrapper.text()).not.toContain('Hypoallergenic')
  })

  it('shows Hypoallergenic badge and single-value ranges when min equals max', () => {
    const wrapper = mount(BreedCard, {
      props: {
        breed: {
          ...sampleBreed,
          hypoallergenic: true,
          lifeExpectancy: { min: 14, max: 14 },
          maleWeight: { min: 6, max: 6 },
          femaleWeight: { min: 6, max: 6 },
        },
      },
    })

    expect(wrapper.text()).toContain('Hypoallergenic')
    expect(wrapper.text()).toContain('14 years')
    expect(wrapper.text()).toContain('6 kg')
  })

  it('renders header-action and actions slots', () => {
    const wrapper = mount(BreedCard, {
      props: { breed: sampleBreed },
      slots: {
        'header-action': '<button data-test="fav-btn">Fav</button>',
        actions: '<button data-test="details-btn">View Details</button>',
      },
    })

    expect(wrapper.find('[data-test="fav-btn"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="details-btn"]').text()).toBe('View Details')
  })
})
