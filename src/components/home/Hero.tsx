import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section className="bg-[#F5F3EC]">
      <div className="mx-auto grid min-h-[calc(100svh-76px)] w-[min(100%-2rem,1520px)] items-center gap-10 py-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:py-6">
        <div className="max-w-[620px] py-4 lg:py-10">
          <h1 className="mt-6 font-heading text-[2.6rem] font-bold leading-[1.04] tracking-tight text-forest sm:text-5xl xl:text-[4.1rem]">
            Engineering the
            <br />Future of
            <br /><span className="text-natural">Natural Materials.</span>
          </h1>
          <p className="mt-8 max-w-[560px] text-[1.02rem] leading-8 text-ink/72">
            Canaveda is a natural-fiber research and development company creating next-generation materials, textiles, food ingredients and finished products from hemp and regenerative natural fibers including nettle, banana and linen.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/technology" className="btn-primary !px-8">
              Explore Our Technologies <ArrowRight size={17} />
            </Link>
            <Link href="/products" className="btn-outline !px-8">
              View Products
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="grid grid-cols-12 grid-rows-12 gap-3 h-[430px] sm:h-[560px] lg:h-[700px] xl:h-[760px]">
            <div className="relative col-span-7 row-span-12 overflow-hidden bg-botanical">
              <Image src="https://images.unsplash.com/photo-1603909223429-69bb7101f420?auto=format&fit=crop&w=1200&q=80" alt="Hemp plants growing in natural light" fill priority className="object-cover object-center" sizes="(max-width: 1024px) 58vw, 34vw" />
            </div>
            <div className="relative col-span-5 row-span-5 overflow-hidden bg-botanical">
              <Image src="https://images.unsplash.com/photo-1620799139507-2a76f79a2f4d?auto=format&fit=crop&w=900&q=80" alt="Natural woven hemp fabric texture" fill className="object-cover" sizes="(max-width: 1024px) 40vw, 18vw" />
            </div>
            <div className="relative col-span-5 row-span-4 overflow-hidden bg-botanical">
              <Image src="https://images.unsplash.com/photo-1486887396153-fa416526c108?auto=format&fit=crop&w=900&q=80" alt="Natural fiber yarn spools" fill className="object-cover" sizes="(max-width: 1024px) 40vw, 18vw" />
            </div>
            <div className="relative col-span-5 row-span-3 overflow-hidden bg-botanical">
              <Image src="https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80" alt="Natural hemp oil in glass dropper bottle" fill className="object-cover" sizes="(max-width: 1024px) 40vw, 18vw" />
            </div>
          </div>
          <div className="absolute -bottom-5 -left-5 hidden xl:block bg-forest text-cream px-7 py-6 max-w-[240px]">
            <p className="font-heading text-2xl font-bold text-beige">5+</p>
            <p className="mt-1 text-sm text-cream/80 leading-snug">Natural fiber platforms under one R&amp;D vision.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

