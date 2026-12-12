// db/schema/enums.ts
export const PortfolioStatus = ['draft', 'published', 'archived'] as const;
export type PortfolioStatus = typeof PortfolioStatus[number];

export const BlockType = [
  'hero', 'gallery', 'text', 'video', 'embed', 'tech_stack', 'links', 'divider',
] as const;
export type BlockType = typeof BlockType[number];

export const ActivityType = ['Volunteer', 'Publication', 'Leadership'] as const;
export type ActivityType = typeof ActivityType[number];

export const UserRole = ['admin', 'editor'] as const;
export type UserRole = typeof UserRole[number];

/** Untuk siapa project dibuat. Urutan array = urutan tab di /projects. */
export const PortfolioCategory = ['professional', 'client', 'exploration', 'college'] as const;
export type PortfolioCategory = typeof PortfolioCategory[number];

export const CategoryLabel: Record<PortfolioCategory, string> = {
  professional: 'Professional',
  client: 'Client',
  exploration: 'Exploration',
  college: 'College',
};
