// Short names for the feature and role pages, for navigation and lists. Each slug is a file in
// content/feature or content/role. `plan` follows the app's tiers (facts.tiers).

export const FEATURES = [
  { slug: 'logging', name: 'Logging', plan: 'Free, more with Premium' },
  { slug: 'pace-and-targets', name: 'Pace and targets', plan: 'Free' },
  { slug: 'pay-check', name: 'Pay check', plan: 'Free' },
  { slug: 'tax-estimate', name: 'Tax estimate', plan: 'Premium' },
  { slug: 'private-work', name: 'Private work', plan: 'Free, more with Premium' },
  { slug: 'more-than-one-practice', name: 'More than one practice', plan: 'Premium' },
  { slug: 'reports-and-records', name: 'Reports and records', plan: 'Free, more with Premium' },
] as const;

export const ROLES = [
  { slug: 'associate-dentists', name: 'Associate dentists' },
  { slug: 'dental-therapists', name: 'Dental therapists' },
  { slug: 'dental-hygienists', name: 'Dental hygienists' },
  { slug: 'locum-dentists', name: 'Locum dentists' },
  { slug: 'private-dentists', name: 'Private dentists' },
  { slug: 'salaried-dentists', name: 'Salaried dentists' },
] as const;

export type FeatureSlug = (typeof FEATURES)[number]['slug'];
export type RoleSlug = (typeof ROLES)[number]['slug'];

export const featurePath = (slug: FeatureSlug) => `/features/${slug}/`;
export const rolePath = (slug: RoleSlug) => `/for/${slug}/`;
