import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Breed } from '@/entities/breed'

import { BreedSearchInput, searchBreeds } from '..'

function breed(name: string): Breed {
  return {
    id: name.toLowerCase(),
    name,
    description: '',
    lifeExpectancy: { min: 10, max: 12 },
    maleWeight: { min: 10, max: 20 },
    femaleWeight: { min: 10, max: 20 },
    hypoallergenic: false,
    groupId: null,
  }
}

const breeds = [breed('Golden Retriever'), breed('Afghan Hound'), breed('Airedale Terrier')]

describe('searchBreeds', () => {
  it('returns every breed for an empty or blank query', () => {
    expect(searchBreeds(breeds, '')).toHaveLength(3)
    expect(searchBreeds(breeds, '   ')).toHaveLength(3)
  })

  it('matches part of the name, ignoring case and outer spaces', () => {
    expect(searchBreeds(breeds, '  TERRIER ').map((b) => b.name)).toEqual(['Airedale Terrier'])
    expect(searchBreeds(breeds, 'a').map((b) => b.name)).toEqual([
      'Afghan Hound',
      'Airedale Terrier',
    ])
  })
})

describe('BreedSearchInput', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('emits the trimmed query only after the user stops typing', async () => {
    const wrapper = mount(BreedSearchInput, { props: { modelValue: '', delay: 300 } })
    const input = wrapper.get('input')

    await input.setValue('ter')
    vi.advanceTimersByTime(200)
    await input.setValue('terrier ')
    vi.advanceTimersByTime(299)
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    vi.advanceTimersByTime(1)
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toEqual([['terrier']])
  })

  it('clears the field and the query at once', async () => {
    const wrapper = mount(BreedSearchInput, { props: { modelValue: 'hound' } })

    await wrapper.get('[aria-label="Clear search"]').trigger('click')

    expect(wrapper.get('input').element.value).toBe('')
    expect(wrapper.emitted('update:modelValue')).toEqual([['']])
  })

  it('shows a query set from outside', async () => {
    const wrapper = mount(BreedSearchInput, { props: { modelValue: '' } })

    await wrapper.setProps({ modelValue: 'retriever' })

    expect(wrapper.get('input').element.value).toBe('retriever')
  })
})
