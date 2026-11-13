"use client";

import Link from "next/link";
import { Headset, RefreshCw } from "lucide-react";

export function ServerErrorView({ reset }: { reset: () => void }) {
  return (
    <main className="server-error-page" id="main-content">
      <style>{`
        .server-error-page{--navy:#101d50;--orange:#ed4b0b;position:fixed;inset:0;z-index:9999;isolation:isolate;display:flex;min-height:100svh;width:100%;flex-direction:column;overflow-x:hidden;overflow-y:auto;background:#fffdfa;color:var(--navy);font-family:Arial,Helvetica,sans-serif}
        .server-error-page:before{position:absolute;z-index:-1;right:-8rem;top:10rem;width:44rem;height:30rem;border-radius:50%;background:radial-gradient(ellipse,#fff1e7 0%,rgba(255,241,231,.55) 55%,transparent 72%);content:""}
        .server-error-brand{display:flex;align-items:center;gap:1rem;width:min(100% - 3rem,1380px);margin:2rem auto 0}
        .server-error-brand img{width:6rem;height:5rem;object-fit:contain}
        .server-error-brand h2{margin:0;border-bottom:2px solid var(--orange);padding-bottom:.35rem;font-size:clamp(1.25rem,2.4vw,2rem);font-weight:800;letter-spacing:-.04em}
        .server-error-brand p{margin:.35rem 0 0;font-size:clamp(.82rem,1.3vw,1.1rem);color:#29365e}
        .server-error-content{display:grid;width:min(100% - 3rem,1380px);flex:1;grid-template-columns:1.08fr .92fr;align-items:center;gap:2rem;margin:1rem auto 5rem}
        .server-error-copy{padding:2rem 0}
        .server-error-label{display:inline-flex;border-radius:1.2rem;background:linear-gradient(100deg,#ffe2d1,#fff3eb);padding:.75rem 1.35rem;color:#c83d05;font-size:clamp(1rem,1.7vw,1.45rem);font-weight:800}
        .server-error-copy h1{max-width:800px;margin:2rem 0 1rem;font-size:clamp(2.4rem,5vw,4.5rem);font-weight:850;line-height:1.04;letter-spacing:-.055em}
        .server-error-copy h1 span{color:#d94108}
        .server-error-copy>p{max-width:700px;margin:0;color:#596071;font-size:clamp(1.05rem,1.8vw,1.55rem);line-height:1.6}
        .server-error-actions{display:flex;flex-wrap:wrap;gap:1rem;margin-top:2.5rem}
        .server-error-actions button,.server-error-actions a{display:inline-flex;min-height:4rem;align-items:center;justify-content:center;gap:.75rem;border:2px solid var(--orange);border-radius:1rem;padding:.75rem 1.5rem;font-size:clamp(1rem,1.6vw,1.35rem);font-weight:800;text-decoration:none;transition:transform .18s,background .18s}
        .server-error-actions button{background:linear-gradient(135deg,#f15a0c,#dd3c06);color:white;cursor:pointer}
        .server-error-actions a{background:#fffdfa;color:#d94108}
        .server-error-actions button:hover,.server-error-actions a:hover{transform:translateY(-2px)}
        .server-error-illustration{width:100%;max-width:700px;justify-self:center}
        .server-error-footer{position:absolute;right:0;bottom:0;left:0;z-index:-1;width:100%;height:14rem}
        @media(max-width:800px){.server-error-brand{width:calc(100% - 2rem);margin-top:1.25rem}.server-error-brand img{width:4.5rem;height:4rem}.server-error-content{width:calc(100% - 2rem);grid-template-columns:1fr;gap:.5rem;margin:2rem auto 7rem}.server-error-copy{padding:1rem 0 0}.server-error-copy h1{margin-top:1.3rem}.server-error-illustration{width:min(100%,520px);grid-row:2}.server-error-actions{margin-top:1.5rem}.server-error-actions button,.server-error-actions a{min-height:3.5rem}.server-error-footer{height:8rem}}
        @media(max-width:480px){.server-error-brand{gap:.65rem}.server-error-brand img{width:3.6rem;height:3.5rem}.server-error-brand h2{font-size:1.05rem}.server-error-brand p{font-size:.72rem}.server-error-label{padding:.6rem .85rem}.server-error-copy h1{font-size:2.35rem}.server-error-copy>p{font-size:1rem}.server-error-actions{display:grid}.server-error-actions button,.server-error-actions a{width:100%;font-size:1rem}.server-error-content{margin-top:1.5rem}}
        @media(prefers-reduced-motion:reduce){.server-error-actions button,.server-error-actions a{transition:none}}
      `}</style>
      <header className="server-error-brand">
        <img src="/sis-logo.png" alt="" />
        <div>
          <h2>Satyam International School</h2>
          <p>
            Nurturing Knowledge <span style={{ color: "#ed4b0b" }}>•</span>{" "}
            Building Character
          </p>
        </div>
      </header>
      <section
        className="server-error-content"
        aria-labelledby="server-error-title"
      >
        <div className="server-error-copy">
          <div className="server-error-label">500 – Internal Server Error</div>
          <h1 id="server-error-title">
            We couldn’t load <span>this page</span>
          </h1>
          <p>
            Please try again. If the problem continues, contact the school
            office for assistance.
          </p>
          <div className="server-error-actions">
            <button type="button" onClick={reset}>
              <RefreshCw size={24} />
              Try Again
            </button>
            <Link href="/contact/contact-us">
              <Headset size={25} />
              Contact the School
            </Link>
          </div>
        </div>
        <svg
          className="server-error-illustration"
          viewBox="0 0 720 520"
          role="img"
          aria-label="A computer showing an error warning, with books and a plant"
        >
          <ellipse cx="365" cy="466" rx="330" ry="24" fill="#ffe2d1" />
          <path
            d="M80 350c35-125 136-149 240-116 88 28 109-81 226-77 76 3 142 73 119 148-23 72 24 91 6 134H97c-29-29-28-58-17-89Z"
            fill="#fff2e9"
          />
          <g fill="#ffeadf">
            <path d="M162 101a42 42 0 1 1 84 0 42 42 0 0 1-84 0Zm20 0a22 22 0 1 0 44 0 22 22 0 0 0-44 0Z" />
            <path d="M153 76h18v50h-18zm67 0h18v50h-18zm-49-11 13-13 35 35-13 13zm0 60 35-35 13 13-35 35zm-26-32h50v18h-50zm60-48h18v50h-18z" />
            <path d="M114 188a25 25 0 1 1 50 0 25 25 0 0 1-50 0Zm13 0a12 12 0 1 0 24 0 12 12 0 0 0-24 0Z" />
            <path d="M117 171h12v35h-12zm32 0h12v35h-12zm-26-3 9-9 25 25-9 9zm0 40 25-25 9 9-25 25zm-13-26h35v12h-35zm42-34h12v35h-12z" />
          </g>
          <g stroke="#ff851f" strokeLinecap="round" strokeWidth="9">
            <path d="m365 87-22-37m57 27V34m39 44 23-35" />
          </g>
          <g>
            <rect
              x="210"
              y="116"
              width="360"
              height="270"
              rx="24"
              fill="#14234e"
            />
            <rect
              x="224"
              y="132"
              width="332"
              height="232"
              rx="13"
              fill="#f7f8fc"
            />
            <path
              d="M237 132h306a13 13 0 0 1 13 13v22H224v-22a13 13 0 0 1 13-13Z"
              fill="#dfe5f8"
            />
            <circle cx="244" cy="149" r="6" fill="#fa7161" />
            <circle cx="265" cy="149" r="6" fill="#ffb547" />
            <circle cx="286" cy="149" r="6" fill="#3e83db" />
            <path
              d="m390 197 51 88a13 13 0 0 1-11 20h-102a13 13 0 0 1-11-20l51-88a13 13 0 0 1 22 0Z"
              fill="#ff5538"
              stroke="#ff835f"
              strokeWidth="6"
            />
            <path
              d="M379 221v37m0 20v2"
              stroke="white"
              strokeLinecap="round"
              strokeWidth="12"
            />
            <text
              x="390"
              y="345"
              fill="#d93708"
              fontFamily="Arial,sans-serif"
              fontSize="54"
              fontWeight="800"
              textAnchor="middle"
            >
              500
            </text>
            <path d="M181 385h420l-24 31H205z" fill="#25477c" />
            <path
              d="M205 416h373a20 20 0 0 1-20 14H225a20 20 0 0 1-20-14Z"
              fill="#193662"
            />
            <circle cx="390" cy="126" r="3" fill="#091634" />
          </g>
          <g>
            <path
              d="M524 392c8-71 47-101 62-115 5 49-7 88-44 120"
              fill="#54aa36"
            />
            <path
              d="M536 397c-11-52-40-75-62-90 2 48 19 75 56 98"
              fill="#6dbb43"
            />
            <path
              d="M540 400c15-52 51-69 78-80-7 45-29 72-72 91"
              fill="#4c9e32"
            />
            <path d="M527 396h70l-8 59h-54z" fill="#f28a23" />
            <path d="M521 391h82v14h-82z" fill="#ffae3e" />
          </g>
          <g>
            <path
              d="M51 397h196a14 14 0 0 1 14 14v19H51a14 14 0 0 1 0-33Z"
              fill="#f87819"
            />
            <path d="M62 403h184v16H62a8 8 0 0 1 0-16Z" fill="#fff4e9" />
            <path
              d="M33 432h215a14 14 0 0 1 14 14v19H33a14 14 0 0 1 0-33Z"
              fill="#e8640d"
            />
            <path d="M47 438h198v16H47a8 8 0 0 1 0-16Z" fill="#fff8f2" />
          </g>
          <path
            d="M0 449c118-31 191-17 307 5 103 20 171 22 275-1 50-12 90-21 138-14v81H0Z"
            fill="#ffb578"
            opacity=".42"
          />
          <path
            d="M0 477c131-31 225-23 339-1 99 19 164 22 263-1 44-10 81-15 118-8v53H0Z"
            fill="#ff9a45"
            opacity=".42"
          />
        </svg>
      </section>
      <svg
        className="server-error-footer"
        viewBox="0 0 1600 220"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 58c180-48 339-42 543 8 212 52 360 79 570 25 190-49 313-94 487-43v172H0Z"
          fill="#ffe1cc"
        />
        <path
          d="M0 113c218-58 365-50 561-4 233 55 365 69 563 19 188-48 327-79 476-27v119H0Z"
          fill="#ffc18e"
          opacity=".75"
        />
        <path
          d="M0 162c234-52 393-48 593-12 228 41 356 51 554 8 165-36 307-53 453-23v85H0Z"
          fill="#ff9f4e"
          opacity=".62"
        />
      </svg>
    </main>
  );
}
