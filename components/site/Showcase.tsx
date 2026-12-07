import { PhoneClip } from '@/components/media/PhoneClip';
import { VoiceDemo } from '@/components/media/VoiceDemo';

// In a feature page's MDX: a passage of text with the app beside it, either a recorded clip
// (clip + label) or the voice animation (voice).
export function Showcase({
  clip,
  label,
  voice = false,
  children,
}: {
  clip?: string;
  label?: string;
  voice?: boolean;
  children: React.ReactNode;
}) {
  if (!voice && (!clip || !label)) throw new Error('Showcase needs clip and label, or voice');
  return (
    <div className="showcase my-16 grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_15rem] md:gap-14 lg:grid-cols-[minmax(0,42rem)_16rem] lg:gap-20">
      <div className="prose-page">{children}</div>
      <div className="mx-auto w-[15rem] md:w-full">{voice ? <VoiceDemo /> : <PhoneClip name={clip!} label={label!} />}</div>
    </div>
  );
}
