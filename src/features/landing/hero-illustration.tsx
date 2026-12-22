import Image from "next/image";

export function HeroIllustration() {
  return (
    <div className="landing-hero-art relative mx-auto w-full max-w-[760px] lg:ml-auto lg:mr-0 lg:max-w-none">
      <Image
        src="/grolyx-local-business-network.png"
        alt="Grolyx connecting local businesses: a cafe, grocery store, salon and medical shop"
        width={1588}
        height={990}
        priority
        sizes="(max-width: 1024px) 100vw, 55vw"
        className="h-auto w-full object-contain"
      />
    </div>
  );
}
