import { useState, useEffect, useMemo, useRef } from "react";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";

const DEFAULT_TESTIMONIALS = [
  {
    barberName: "Dummy Barber",
    location: "Colombia - Sucre",
    comment:
      "Razoryy cambió por completo el caos de las citas de los sábados. El control de comisiones nos ahorra horas de Excel.",
    rating: 5,
  },
];

const AUTOPLAY_DELAY = 5000;

function chunkWithIndex(items, size) {
  const pages = [];
  for (let i = 0; i < items.length; i += size) {
    pages.push(
      items
        .slice(i, i + size)
        .map((item, offset) => ({ item, originalIndex: i + offset })),
    );
  }
  return pages;
}

export function TestimonialsSection({ testimonials = DEFAULT_TESTIMONIALS }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardsToShow, setCardsToShow] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const autoplayRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setCardsToShow(3);
      } else if (window.innerWidth >= 768) {
        setCardsToShow(2);
      } else {
        setCardsToShow(1);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const pages = useMemo(
    () => chunkWithIndex(testimonials, cardsToShow),
    [testimonials, cardsToShow],
  );
  const maxIndex = Math.max(0, pages.length - 1);

  useEffect(() => {
    setCurrentIndex(0);
  }, [cardsToShow, testimonials]);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex >= maxIndex ? 0 : prevIndex + 1));
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? maxIndex : prevIndex - 1,
    );
  };

  useEffect(() => {
    if (maxIndex === 0 || isPaused) return undefined;
    autoplayRef.current = setTimeout(nextSlide, AUTOPLAY_DELAY);
    return () => clearTimeout(autoplayRef.current);
  }, [currentIndex, maxIndex, isPaused]);

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto relative">
        {/* Encabezado */}
        <div className="text-center mb-14">
          <span className="inline-block px-3 py-1 mb-4 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium uppercase tracking-wider">
            Testimonios
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
            Lo que dicen quienes ya usan Razoryy
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-base sm:text-lg">
            Descubre cómo ayudamos a dueños y especialistas a optimizar sus
            locales día a día.
          </p>
        </div>

        {/* Carrusel */}
        <div
          className="relative flex items-center"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {maxIndex > 0 && (
            <button
              onClick={prevSlide}
              className="hidden md:flex items-center justify-center absolute -left-3 lg:-left-5 z-20 p-2.5 rounded-full bg-slate-900/90 hover:bg-indigo-600 border border-white/10 text-slate-300 hover:text-white transition-all shadow-xl backdrop-blur-md cursor-pointer"
              aria-label="Testimonio anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <div className="w-full px-0 md:px-2">
            <div className="overflow-x-auto md:overflow-hidden snap-x snap-mandatory scrollbar-none">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{
                  transform:
                    cardsToShow > 1
                      ? `translateX(-${currentIndex * 100}%)`
                      : "none",
                }}
              >
                {pages.map((page, pageIdx) => (
                  <div
                    key={pageIdx}
                    className={`flex gap-6 w-full shrink-0 snap-center ${
                      page.length < cardsToShow ? "justify-center" : ""
                    }`}
                  >
                    {page.map(({ item: testi, originalIndex: idx }) => {
                      const emptyStars = Math.max(0, 5 - testi.rating);
                      const firstLetter = testi.barberName
                        .charAt(0)
                        .toUpperCase();

                      return (
                        <div
                          key={idx}
                          className="relative w-[calc(100%-16px)] mx-2 md:mx-0 md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] shrink-0 rounded-2xl p-6 bg-slate-900/70 backdrop-blur-md border border-white/10 hover:border-indigo-500/30 flex flex-col justify-between min-h-64 transition-colors shadow-xl shadow-black/20"
                        >
                          <Quote className="absolute top-5 right-5 w-8 h-8 text-indigo-500/15 pointer-events-none" />

                          <div>
                            <div className="flex gap-1 mb-4">
                              {[...Array(testi.rating)].map((_, i) => (
                                <Star
                                  key={`f-${idx}-${i}`}
                                  className="w-4 h-4 fill-amber-400 text-amber-400"
                                />
                              ))}
                              {[...Array(emptyStars)].map((_, i) => (
                                <Star
                                  key={`e-${idx}-${i}`}
                                  className="w-4 h-4 text-slate-700"
                                />
                              ))}
                            </div>
                            <p className="text-slate-300 text-sm lg:text-base leading-relaxed mb-6">
                              &ldquo;{testi.comment}&rdquo;
                            </p>
                          </div>

                          <div className="flex items-center gap-3 border-t border-white/10 pt-4">
                            <div className="w-10 h-10 bg-linear-to-br from-indigo-500/20 to-cyan-500/20 text-indigo-300 border border-indigo-500/30 rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                              {firstLetter}
                            </div>
                            <div>
                              <h4 className="text-white font-semibold text-sm leading-tight">
                                {testi.barberName}
                              </h4>
                              <p className="text-slate-400 text-xs mt-0.5">
                                {testi.location}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {maxIndex > 0 && (
            <button
              onClick={nextSlide}
              className="hidden md:flex items-center justify-center absolute -right-3 lg:-right-5 z-20 p-2.5 rounded-full bg-slate-900/90 hover:bg-indigo-600 border border-white/10 text-slate-300 hover:text-white transition-all shadow-xl backdrop-blur-md cursor-pointer"
              aria-label="Siguiente testimonio"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Indicadores de página */}
        {maxIndex > 0 && (
          <div className="flex justify-center gap-2 mt-8">
            {pages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentIndex
                    ? "w-7 bg-indigo-500"
                    : "w-2 bg-slate-700 hover:bg-slate-600"
                }`}
                aria-label={`Ir a la página ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}