import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import { EmptyState } from '../index'

describe('EmptyState', () => {
  it('renders title, description and emits action from default button', async () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No results',
        description: 'Try another filter.',
        actionLabel: 'Reset filters',
      },
    })

    expect(wrapper.text()).toContain('No results')
    expect(wrapper.text()).toContain('Try another filter.')

    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('action')).toHaveLength(1)
  })

  it('renders custom #actions and #icon slots', () => {
    const wrapper = mount(EmptyState, {
      props: { title: 'Empty list' },
      slots: {
        icon: '<span data-test="custom-icon">*</span>',
        actions: '<button data-test="custom-cta">Create</button>',
      },
    })

    expect(wrapper.find('[data-test="custom-icon"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="custom-cta"]').text()).toBe('Create')
  })
})
