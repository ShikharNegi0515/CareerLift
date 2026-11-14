'use client';

import React from 'react';
import Link from 'next/link';

// Exact cards from Akadian's testimonial grid
const TESTIMONIALS = [
  {
    id: 1,
    img: 'https://akadian.com/wp-content/uploads/2024/12/26-719x800.jpg',
    alt: 'Meagan Wong quote',
  },
  {
    id: 2,
    img: 'https://akadian.com/wp-content/uploads/2024/12/75.png',
    alt: 'Donna Peterson quote',
  },
  {
    id: 3,
    img: 'https://akadian.com/wp-content/uploads/2024/12/74.png',
    alt: 'Melinda Hyatt quote',
  },
  {
    id: 4,
    img: 'https://akadian.com/wp-content/uploads/2024/12/70.png',
    alt: 'Cheryl Garland quote',
  },
  {
    id: 5,
    img: 'https://akadian.com/wp-content/uploads/2024/12/69.png',
    alt: 'Tanya Gonzalez quote',
  },
  {
    id: 6,
    img: 'https://akadian.com/wp-content/uploads/2024/12/68.png',
    alt: 'Bill Young quote',
  },
  {
    id: 7,
    img: 'https://akadian.com/wp-content/uploads/2024/12/66.png',
    alt: 'Carly Lewis quote',
  },
  {
    id: 8,
    img: 'https://akadian.com/wp-content/uploads/2024/12/65.png',
    alt: 'Renee Terrien Bellotte quote',
  },
  {
    id: 9,
    img: 'https://akadian.com/wp-content/uploads/2024/12/64.png',
    alt: 'Kevin Iggens quote',
  },
  {
    id: 10,
    img: 'https://akadian.com/wp-content/uploads/2024/12/62.png',
    alt: 'Sonya Dorsey quote',
  },
  {
    id: 11,
    img: 'https://akadian.com/wp-content/uploads/2024/12/61.png',
    alt: 'Alicia Vallejos Pezzini quote',
  },
  {
    id: 12,
    img: 'https://akadian.com/wp-content/uploads/2024/12/59.png',
    alt: 'Lynn Neely Bogan quote',
  },
];

export const TestimonialsSection: React.FC = () => {
  return (
    <section className="akadian-testimonial-section">
      <style jsx global>{`
        .akadian-testimonial-section {
          padding: 100px 5vw;
          background: #fffaef;
          position: relative;
          overflow: hidden;
        }
        @media screen and (max-width: 577px) {
          .akadian-testimonial-section {
            padding: 20px 6vw;
          }
        }
        .akadian-testimonial-section .ak-container {
          max-width: 1500px;
          margin: 0 auto;
          position: relative;
        }
        .akadian-testimonial-section .ak-title-wrapper {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          right: 0;
          text-align: center;
          margin-bottom: 2rem;
          z-index: 0;
          pointer-events: none;
        }
        .akadian-testimonial-section .ak-title-wrapper h2 {
          position: sticky;
          height: 100dvh;
          margin-top: calc(-50vh + 100px);
          margin-bottom: -20vh;
          top: 0;
          display: grid;
          place-items: center;
          font-size: 6rem;
          font-family: 'Graphik', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          font-weight: 500;
          line-height: 1.1;
          letter-spacing: -4px;
          color: #282d4d;
          max-width: 1100px;
          margin-left: auto;
          margin-right: auto;
        }
        @media screen and (max-width: 1024px) {
          .akadian-testimonial-section .ak-title-wrapper h2 {
            font-size: 4rem;
            letter-spacing: -2px;
          }
        }
        @media screen and (max-width: 768px) {
          .akadian-testimonial-section .ak-title-wrapper h2 {
            font-size: 2.5rem;
            letter-spacing: -1.5px;
          }
        }
        @media screen and (max-width: 576px) {
          .akadian-testimonial-section .ak-title-wrapper h2 {
            font-size: 2rem;
            letter-spacing: -1px;
          }
        }
        .akadian-testimonial-section .ak-testimonial-grid {
          display: grid;
          background: linear-gradient(180deg, rgba(255, 254, 250, 0) 0%, rgba(255, 254, 250, 0) 200px, rgba(255, 254, 250, 0.9) 500px, rgba(255, 254, 250, 0.9) 100%);
          position: relative;
          z-index: 1;
          padding-top: 220px;
        }
        @media screen and (max-width: 576px) {
          .akadian-testimonial-section .ak-testimonial-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
            padding-top: 160px;
          }
        }
        @media screen and (min-width: 577px) {
          .akadian-testimonial-section .ak-testimonial-grid {
            grid-template-columns: repeat(4, 1fr);
            grid-template-rows: repeat(3, 0.5fr);
            grid-gap: 20px;
            grid-column-gap: 10px;
          }
        }
        @media screen and (min-width: 769px) {
          .akadian-testimonial-section .ak-testimonial-grid {
            grid-template-columns: repeat(6, 1fr);
            grid-template-rows: repeat(4, 0.5fr);
            grid-gap: 20px;
            grid-column-gap: 10px;
          }
        }
        @media screen and (min-width: 1025px) {
          .akadian-testimonial-section .ak-testimonial-grid {
            grid-template-columns: repeat(9, 1fr);
            grid-template-rows: repeat(4, 0.5fr);
            grid-gap: 40px;
            grid-column-gap: 10px;
          }
        }
        .akadian-testimonial-section .ak-testimonial {
          display: flex;
          flex-direction: column;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          gap: 1rem;
        }
        @media screen and (min-width: 577px) {
          .akadian-testimonial-section .ak-testimonial {
            grid-column: span 2;
            grid-row: span 3;
            padding: 0.5rem;
          }
        }
        @media screen and (min-width: 769px) {
          .akadian-testimonial-section .ak-testimonial {
            grid-row: span 3;
            grid-column: span 3;
            padding: 1rem;
          }
        }
        @media screen and (min-width: 1240px) {
          .akadian-testimonial-section .ak-testimonial {
            grid-row: span 3;
            grid-column: span 3;
            padding: 2rem;
          }
        }
        .akadian-testimonial-section .ak-screenshot-wrapper {
          position: relative;
          padding: 1.5rem 1.25rem;
          background-color: #ffffff;
          border-radius: 1.5rem;
          border: 1px solid #493c2b24;
          box-shadow: 0 4px 20px rgba(73, 60, 43, 0.04);
        }
        @media screen and (max-width: 576px) {
          .akadian-testimonial-section .ak-screenshot-wrapper {
            display: flex;
            flex-direction: row;
            flex-wrap: wrap;
            justify-content: center;
            align-items: center;
            gap: 1rem;
            width: 100%;
            max-width: 420px;
          }
        }
        @media screen and (min-width: 769px) {
          .akadian-testimonial-section .ak-screenshot-wrapper {
            display: inline-block;
          }
        }
        .akadian-testimonial-section .ak-screenshot-wrapper img.ak-screenshot {
          display: block;
          width: 100%;
          height: auto;
          border-radius: 0.75rem;
        }
        .akadian-testimonial-section .ak-screenshot-wrapper:after {
          content: url("https://akadian.com/wp-content/themes/Akadian-Wordpress-Theme/assets/images/svgs/testimonial-carat.svg");
          position: absolute;
          left: 2rem;
          bottom: calc(100% - 6px);
        }
        .akadian-testimonial-section .ak-testimonial:nth-child(even) .ak-screenshot-wrapper:after {
          left: auto;
          right: 2rem;
          top: calc(100% + 18px);
          transform: rotate(180deg);
        }
        @media screen and (min-width: 769px) {
          .akadian-testimonial-section .ak-testimonial:nth-child(1) {
            grid-row: span 4;
          }
          .akadian-testimonial-section .ak-testimonial:nth-child(2) {
            padding-left: 3rem;
            padding-right: 1rem;
          }
          .akadian-testimonial-section .ak-testimonial:nth-child(3) {
            grid-row: span 5;
          }
          .akadian-testimonial-section .ak-testimonial:nth-child(5) .ak-screenshot-wrapper {
            margin-left: -4vw;
          }
          .akadian-testimonial-section .ak-testimonial:nth-child(5) .ak-screenshot-wrapper:before {
            content: url("https://akadian.com/wp-content/themes/Akadian-Wordpress-Theme/assets/images/svgs/testimonial-recommend.svg");
            position: absolute;
            top: -6rem;
            left: -4rem;
            transform: rotate(-7deg);
            z-index: 2;
          }
          .akadian-testimonial-section .ak-testimonial:nth-child(6) {
            grid-row: span 2;
            padding-left: 5rem;
            padding-right: 1rem;
          }
          .akadian-testimonial-section .ak-testimonial:nth-child(6) .ak-screenshot-wrapper {
            margin-right: -4vw;
            margin-top: -2rem;
          }
          .akadian-testimonial-section .ak-testimonial:nth-child(6) .ak-screenshot-wrapper:before {
            content: url("https://akadian.com/wp-content/themes/Akadian-Wordpress-Theme/assets/images/svgs/testimonial-thumbs-up.svg");
            position: absolute;
            top: -9rem;
            right: 2rem;
            transform: rotate(9deg);
            z-index: 2;
          }
          .akadian-testimonial-section .ak-testimonial:nth-child(7) {
            padding-top: 3rem;
            padding-bottom: 3rem;
            padding-left: 4rem;
            padding-right: 1rem;
          }
          .akadian-testimonial-section .ak-testimonial:nth-child(8) {
            padding-right: 0rem;
            padding-left: 4rem;
          }
          .akadian-testimonial-section .ak-testimonial:nth-child(9) {
            padding-left: 1rem;
          }
        }
        .akadian-testimonial-section .ak-tagline-flex-wrapper {
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          gap: 3rem;
          position: relative;
          z-index: 1;
          padding-top: 60px;
        }
        @media screen and (max-width: 769px) {
          .akadian-testimonial-section .ak-tagline-flex-wrapper {
            gap: 1rem;
          }
        }
        .akadian-testimonial-section .ak-tagline-flex-wrapper h3 {
          margin: 0;
          padding: 0;
          font-family: 'Graphik', -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 2rem;
          font-weight: 500;
          color: #282d4d;
          letter-spacing: -1px;
        }
        .akadian-testimonial-section .ak-button {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 2rem;
          border-radius: 9999px;
          background: #ffffff;
          border: 1px solid rgba(73, 60, 43, 0.18);
          font-family: 'Graphik', -apple-system, BlinkMacSystemFont, sans-serif;
          font-weight: 500;
          font-size: 1rem;
          color: #282d4d;
          box-shadow: 0 4px 14px rgba(73, 60, 43, 0.06);
          transition: all 0.2s ease;
        }
        .akadian-testimonial-section .ak-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(73, 60, 43, 0.12);
        }
      `}</style>

      <div className="ak-container">
        {/* Exact Sticky Title */}
        <div className="ak-title-wrapper">
          <h2>Kind Words From Our Successful Students</h2>
        </div>

        {/* Exact 9-column / 6-column masonry grid */}
        <div className="ak-testimonial-grid">
          {TESTIMONIALS.map((t) => (
            <article key={t.id} className="ak-testimonial">
              <div className="ak-screenshot-wrapper">
                <img
                  className="ak-screenshot"
                  src={t.img}
                  alt={t.alt}
                  loading="lazy"
                />
              </div>
            </article>
          ))}
        </div>

        {/* Exact Tagline + Button */}
        <div className="ak-tagline-flex-wrapper">
          <h3>And that’s just a preview</h3>
          <Link href="/jobs" className="ak-button">
            <span>Read Even More</span>
            <svg width="16" height="17" viewBox="0 0 16 17" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M11.0387 11.3505L11.9025 12.2144L16 8.11688L11.9025 4.01941L11.0387 4.88326L13.6614 7.50596H0V8.72781H13.6614L11.0387 11.3505Z"
                fill="#F57A47"
              />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
