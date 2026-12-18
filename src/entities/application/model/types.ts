export type ApplicationStatus = 'pending' | 'approved' | 'rejected'

export type HomeType = 'apartment' | 'house-with-yard' | 'suburban'

export interface AdoptionApplication {
  id: string
  applicantName: string
  email: string
  phone: string
  target: string
  homeType: HomeType
  message: string
  status: ApplicationStatus
  createdAt: string
}

export type SubmitApplicationInput = Omit<AdoptionApplication, 'id' | 'status' | 'createdAt'>
