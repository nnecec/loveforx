export type MembershipPlan = 'free' | 'neo' | 'pro'

export interface PlatformUser {
  id: string
  email: string
  name?: string
  plan: MembershipPlan
  createdAt?: string
}

export interface PlatformCapabilities {
  plan: MembershipPlan
  aiEnabled: boolean
  byoModelAllowed: boolean
  hostedAiEnabled: boolean
  agentEnabled: boolean
  knowledgeSyncEnabled: boolean
  monthlyHostedCredits: number
}

export interface PlatformState {
  apiBaseUrl: string
  websiteBaseUrl: string
  accessToken: string
  refreshToken?: string
  user?: PlatformUser
  capabilities?: PlatformCapabilities
  lastCapabilityRefreshAt?: string
  lastSyncAt?: string
  lastSyncError?: string
}

export interface SyncReport {
  synced: number
  failed: number
  errors: string[]
}
