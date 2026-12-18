export type PetStatus = 'available' | 'pending' | 'adopted'

export interface AdoptionPet {
  id: string
  name: string
  breed: string
  age: string
  city: string
  status: PetStatus
  notes: string
  createdAt: string
}

export type CreatePetInput = Omit<AdoptionPet, 'id' | 'createdAt'>

export type UpdatePetInput = Partial<CreatePetInput>
