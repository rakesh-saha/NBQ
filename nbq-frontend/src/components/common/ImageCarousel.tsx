
'use client';

import React, { useEffect, useState } from 'react';

export function ImageCarousel({
  images,
  alt,
  className = 'h-72',
  blurEdges = false,
}: {
  images: string[];
  alt: string;
  className?: string;
  blurEdges?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [transitionEnabled, setTransitionEnabled] = useState(true);

  const slides = images.filter(Boolean);
  const slideCount = slides.length;

  const slidesWithLoopClone =
    slideCount > 1 ? [...slides, slides[0]] : slides;

  useEffect(() => {
    if (slideCount < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((index) =>
        index >= slideCount - 1 ? slideCount : index + 1
      );
    }, 5000);

    return () => window.clearInterval(timer);
  }, [slideCount]);

  useEffect(() => {
    if (activeIndex !== slideCount || slideCount < 2) return;

    const timer = window.setTimeout(() => {
      setTransitionEnabled(false);
      setActiveIndex(0);

      window.requestAnimationFrame(() => {
        setTransitionEnabled(true);
      });
    }, 700);

    return () => window.clearTimeout(timer);
  }, [activeIndex, slideCount]);

  if (slideCount === 0) return null;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-transparent ${className}`}
      style={
        blurEdges
          ? {
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.3) 5%, black 30%, black 30%, rgba(0, 0, 0, 0.3) 95%, transparent 100%)',
              maskImage:
                'linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.3) 5%, black 30%, black 30%, rgba(0, 0, 0, 0.3) 95%, transparent 100%)',
            }
          : undefined
      }
    >
      {/* Main carousel */}
      <div
        className={`flex h-full ${
          transitionEnabled
            ? 'transition-transform duration-700 ease-in-out motion-reduce:transition-none'
            : ''
        }`}
        style={{
          transform: `translateX(-${activeIndex * 100}%)`,
        }}
      >
        {slidesWithLoopClone.map((image, index) => (
          <div
            key={`${image}-${index}`}
            className="h-full w-full flex-none"
          >
            <img
              src={image}
              alt={`${alt} ${index === slideCount ? 1 : index + 1}`}
              loading={index === 0 ? 'eager' : 'lazy'}
              className="block h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
