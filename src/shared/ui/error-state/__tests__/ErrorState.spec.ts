import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import { ErrorState } from '../index'

describe('ErrorState', () => {
  it('renders alert message and emits retry', async () => {
    const wrapper = mount(ErrorState, {
      props: { message: 'Network failed' },
    })

    expect(wrapper.attributes('role')).toBe('alert')
    expect(wrapper.text()).toContain('Network failed')

    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('disables retry button while retrying', () => {
    const wrapper = mount(ErrorState, {
      props: { message: 'Network failed', retrying: true },
    })

    expect(wrapper.get('button').attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toContain('Retrying...')
  })
})
