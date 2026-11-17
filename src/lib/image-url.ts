import { BASE_URL } from './utils';

/** Route both legacy upload URLs and current image paths through this deployment's API. */
export function resolveImageUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const imagePath = value.match(/\/(?:uploads|api\/public-images)\/((?:avatars|logos)\/[^?#]+)(?:[?#].*)?$/i);
  if (imagePath) return `${BASE_URL.replace(/\/$/, '')}/public-images/${imagePath[1]}`;
  return value;
}
