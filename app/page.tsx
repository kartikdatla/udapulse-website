import { AppStoreButton } from '@/components/site/AppStoreButton';

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-4xl font-bold leading-tight sm:text-5xl">Know where you stand on your UDAs, every day</h1>
      <div className="mt-8">
        <AppStoreButton />
      </div>
    </div>
  );
}
