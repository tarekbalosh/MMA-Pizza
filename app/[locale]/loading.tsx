import Image from 'next/image';

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#1B1918] text-[#FFF6E9] flex flex-col items-center justify-center gap-5 px-4">
      <div className="relative w-32 h-16 flex items-center justify-center">
        <Image
          src="/images/mma-pizza-mark.webp"
          alt="MMA Pizza"
          width={467}
          height={220}
          className="h-14 w-auto object-contain"
          priority
        />
      </div>
      <div
        role="status"
        aria-label="Loading"
        className="w-8 h-8 rounded-full border-2 border-[#FFF6E9]/15 border-t-[#FF6A13] animate-spin motion-reduce:animate-none"
      />
    </div>
  );
}
