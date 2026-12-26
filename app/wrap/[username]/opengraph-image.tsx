import { renderWrappedSocialImage } from './wrapped-social-image';

export const runtime = 'edge';
export const alt = 'Personalized GitHub Wrapped with yearly commits, Git Money, and coding highlights';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return renderWrappedSocialImage(username, size);
}
