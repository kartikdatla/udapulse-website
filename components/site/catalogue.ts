// Short names for the feature and role pages, for navigation and lists. Each slug is a file in
// content/feature or content/role.

export const FEATURES = [
  { slug: 'logging', name: 'Logging' },
  { slug: 'pace-and-targets', name: 'Pace and targets' },
  { slug: 'pay-check', name: 'Pay check' },
  { slug: 'tax-estimate', name: 'Tax estimate' },
  { slug: 'private-work', name: 'Private work' },
  { slug: 'more-than-one-practice', name: 'More than one practice' },
  { slug: 'reports-and-records', name: 'Reports and records' },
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
