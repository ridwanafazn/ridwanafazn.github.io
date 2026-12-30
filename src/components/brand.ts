// Cocokkan nama teknologi dengan ikon brand (Simple Icons di brand-icons.ts).
import { brandIconPaths } from './brand-icons';

const keyByName: Record<string, string> = {
  rust: 'rust',
  golang: 'go',
  'node.js': 'nodedotjs',
  laravel: 'laravel',
  python: 'python',
  java: 'openjdk',
  'google cloud platform': 'googlecloud',
  gcp: 'googlecloud',
  docker: 'docker',
  rabbitmq: 'rabbitmq',
  'next.js': 'nextdotjs',
  'nuxt.js': 'nuxt',
  astro: 'astro',
  'tailwind css': 'tailwindcss',
  react: 'react',
  vue: 'vuedotjs',
  'vue.js': 'vuedotjs',
  svelte: 'svelte',
  'express.js': 'express',
  'go gin': 'gin',
  'spring boot': 'springboot',
  'actix web': 'actix',
  'asp.net core': 'dotnet',
  'alpine.js': 'alpinedotjs',
  aws: 'amazonwebservices',
  linkedin: 'linkedin',
  github: 'github',
  instagram: 'instagram',
  postgresql: 'postgresql',
  mysql: 'mysql',
  redis: 'redis',
  'apache kafka': 'apachekafka',
  mongodb: 'mongodb',
  livewire: 'livewire',
  go: 'go',
  gin: 'gin',
  'vue 3': 'vuedotjs',
};

/** "PostgreSQL 17" → postgresql, "MongoDB Atlas" → mongodb; undefined bila tidak ada ikonnya. */
export function brandKey(name: string): string | undefined {
  const words = name.toLowerCase().split(/\s+/);
  for (let end = words.length; end > 0; end -= 1) {
    const part = words.slice(0, end).join(' ');
    const key = keyByName[part] ?? part;
    if (Object.hasOwn(brandIconPaths, key)) return key;
  }
  return undefined;
}

/** Satu teknologi per ikon (React dan React 19 tidak dobel); yang tanpa ikon dilewati. */
export function iconStack(techStack: string[], limit = 6): string[] {
  const byKey = new Map<string, string>();
  for (const tech of techStack) {
    const key = brandKey(tech);
    if (key) byKey.set(key, tech);
  }
  return [...byKey.values()].slice(0, limit);
}

/** Warna resmi merek. Yang aslinya hitam atau terlalu gelap memakai versi terangnya. */
const colors: Record<string, string> = {
  actix: '#4fb3ff', alpinedotjs: '#8bc0d0', amazonwebservices: '#ff9900', apachekafka: '#ffffff',
  astro: '#ff5d01', cloudflare: '#f38020', cloudinary: '#5a7bff', dart: '#29b6f6', docker: '#2496ed',
  dotnet: '#8a63ff', express: '#ffffff', fastapi: '#00c4a7', flutter: '#47c5fb', gin: '#00a9e0',
  github: '#ffffff', go: '#00add8', googlecloud: '#4285f4', instagram: '#ff3d7f', javascript: '#f7df1e',
  kotlin: '#9b6bff', laravel: '#ff2d20', linkedin: '#2d8cff', livewire: '#fb70a9', mongodb: '#47c251',
  mysql: '#4b9fd5', neon: '#00e599', nestjs: '#f5305b', nextdotjs: '#ffffff', nodedotjs: '#6cc24a',
  nuxt: '#00dc82', openjdk: '#f89820', php: '#8993d8', postgresql: '#5b8fd9', python: '#ffd43b',
  rabbitmq: '#ff6600', react: '#61dafb', redis: '#ff4438', rust: '#f46623', springboot: '#6db33f',
  supabase: '#3ecf8e', svelte: '#ff3e00', tailwindcss: '#06b6d4', typescript: '#4a90e2', vuedotjs: '#42b883',
};

export const brandColor = (key?: string) => (key && colors[key]) || 'var(--color-accent-hover)';
