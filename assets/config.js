// Public values only. Backend stays OFF until Phase 2 isolation proof passes.
// Never put a service-role key, secret key, password, or database connection string here.
// Per-feature flags default false; master flag plus a feature flag plus URL plus
// publishable key are all required before any network call can happen.
window.UniBuddy_CONFIG = {
  enableExperimentalBackend: false,
  supabaseUrl: '',
  supabaseAnonKey: '',
  apiBase: '',
  features: { auth: false, membershipRequest: false, catalogue: false, files: false, unichat: false, universe: false, unidrive: false, unistudio: false, buddy: false, directory: false },
  siteUrl: '',
  googleSiteVerification: ''
};
