import Image from "next/image";

export function HeroIllustration() {
  return (
    <div className="landing-hero-art relative mx-auto w-full max-w-[760px] lg:ml-auto lg:mr-0 lg:max-w-none">
      <Image
        src="/hero-business-portfolio.png"
        alt="GrolyX portfolio connecting Northstar Studio, Field & Form, Cedar Supply and Plant Heads"
        width={1476}
        height={1065}
        priority
        sizes="(max-width: 1024px) 100vw, 55vw"
        className="h-auto w-full object-contain"
      />
    </div>
  );
}
