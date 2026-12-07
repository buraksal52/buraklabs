// Editor field definitions. These mirror the Zod schemas in src/content.config.ts.
// If a schema there changes, change it here too (tests/admin-content.test.mjs guards the key set).

const seoFields = [
  { name: 'seo.title', label: 'SEO title', type: 'text', required: true },
  { name: 'seo.description', label: 'SEO description', type: 'textarea', required: true }
];

const sources = { name: 'sources', label: 'Sources (URLs)', type: 'list', itemType: 'url', help: 'Evidence links, one per line.' };

export const COLLECTIONS = {
  projects: {
    label: 'Projects',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'summary', label: 'Summary', type: 'textarea', required: true },
      { name: 'draft', label: 'Draft (hidden from the public site)', type: 'boolean', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['concept', 'building', 'live', 'archived'], required: true },
      { name: 'maturity', label: 'Evidence maturity', type: 'select', options: ['implemented', 'prototyped', 'explored', 'planned'], required: true },
      { name: 'featured', label: 'Featured', type: 'boolean' },
      { name: 'categories', label: 'Categories', type: 'list', required: true, help: 'One per line.' },
      { name: 'technologies', label: 'Technologies', type: 'list', required: true, help: 'One per line.' },
      { name: 'myRole', label: 'My role', type: 'textarea' },
      { name: 'repositoryUrl', label: 'Repository URL', type: 'url' },
      { name: 'demoId', label: 'Demo id', type: 'text', help: 'Must match an entry in the demo registry.' },
      { name: 'createdAt', label: 'Created at (YYYY-MM-DD)', type: 'text' },
      { name: 'updatedAt', label: 'Updated at (YYYY-MM-DD)', type: 'text' },
      sources,
      ...seoFields
    ]
  },
  research: {
    label: 'Research',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'summary', label: 'Summary', type: 'textarea', required: true },
      { name: 'draft', label: 'Draft (hidden from the public site)', type: 'boolean', required: true },
      { name: 'status', label: 'Research status', type: 'select', options: ['ongoing', 'preprint', 'submitted', 'accepted', 'published', 'archived'], required: true, help: 'Must reflect real evidence.' },
      { name: 'authors', label: 'Authors', type: 'list', required: true, help: 'One per line.' },
      { name: 'researchAreas', label: 'Research areas', type: 'list', required: true, help: 'One per line.' },
      { name: 'startedAt', label: 'Started at', type: 'text' },
      { name: 'venue', label: 'Venue', type: 'text' },
      { name: 'doi', label: 'DOI', type: 'text' },
      { name: 'paperUrl', label: 'Paper URL', type: 'url' },
      { name: 'repositoryUrl', label: 'Repository URL', type: 'url' },
      sources,
      ...seoFields
    ]
  },
  writing: {
    label: 'Writing',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'summary', label: 'Summary', type: 'textarea', required: true },
      { name: 'draft', label: 'Draft (hidden from the public site)', type: 'boolean', required: true },
      { name: 'tags', label: 'Tags', type: 'list', required: true, help: 'One per line.' },
      { name: 'publishedAt', label: 'Published at (YYYY-MM-DD)', type: 'text' },
      { name: 'updatedAt', label: 'Updated at (YYYY-MM-DD)', type: 'text' },
      sources,
      ...seoFields
    ]
  }
};

/** Written first, in this order, in every file. Not editable for existing entries. */
export const IDENTITY_KEYS = ['id', 'translationKey', 'locale', 'slug'];

/** @returns {Array<{ name: string, label: string, type: string, options?: string[], help?: string, required?: boolean, itemType?: string }>} */
export function fieldsFor(collection) {
  return COLLECTIONS[collection]?.fields ?? [];
}
