import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import { PaginationBar } from '../index'

describe('PaginationBar', () => {
  it('hides itself when totalPages <= 1', () => {
    const wrapper = mount(PaginationBar, {
      props: { page: 1, totalPages: 1 },
    })

    expect(wrapper.find('nav').exists()).toBe(false)
  })

  it('renders ellipsis for large page counts and emits update:page', async () => {
    const wrapper = mount(PaginationBar, {
      props: { page: 5, totalPages: 12 },
    })

    expect(wrapper.text()).toContain('…')
    expect(wrapper.get('[aria-current="page"]').text()).toBe('5')

    await wrapper.get('[aria-label="Next page"]').trigger('click')
    expect(wrapper.emitted('update:page')).toEqual([[6]])

    await wrapper.get('[aria-label="Go to page 12"]').trigger('click')
    expect(wrapper.emitted('update:page')?.[1]).toEqual([12])
  })

  it('disables Previous on first page and Next on last page', () => {
    const first = mount(PaginationBar, { props: { page: 1, totalPages: 5 } })
    expect(first.get('[aria-label="Previous page"]').attributes('disabled')).toBeDefined()
    expect(first.get('[aria-label="Next page"]').attributes('disabled')).toBeUndefined()

    const last = mount(PaginationBar, { props: { page: 5, totalPages: 5 } })
    expect(last.get('[aria-label="Next page"]').attributes('disabled')).toBeDefined()
  })
})
