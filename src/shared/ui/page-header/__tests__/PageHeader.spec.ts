import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import { PageHeader } from '../index'

describe('PageHeader', () => {
  it('renders title, eyebrow, slots, and emits back', async () => {
    const wrapper = mount(PageHeader, {
      props: {
        title: 'Breeds',
        eyebrow: 'Catalog',
        description: 'Explore dog breeds.',
        showBack: true,
        backLabel: 'All Breeds',
      },
      slots: {
        actions: '<button data-test="add">Add</button>',
        meta: '<span data-test="meta-badge">20 items</span>',
      },
    })

    expect(wrapper.text()).toContain('Breeds')
    expect(wrapper.text()).toContain('Catalog')
    expect(wrapper.find('[data-test="add"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="meta-badge"]').exists()).toBe(true)

    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('back')).toHaveLength(1)
  })
})
