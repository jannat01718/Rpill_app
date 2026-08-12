export type IntegrationMode = "production";

export interface IntegrationMutationResult { accepted: boolean; adapter: IntegrationMode; message?: string; }
export interface IntegrationSubmissionResult { submitted: boolean; adapter: IntegrationMode; message: string; referenceId?: string; }
