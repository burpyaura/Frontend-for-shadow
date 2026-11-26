// Icon artwork ported verbatim from the original Shadow Play design.
export const CATEGORY_LABELS = {
  anime: ["Anime", "Movies"],
  bollywood: ["Bollywood", "Movies"],
  hollywood: ["Hollywood", "Movies"],
  action: ["Action", "Movies"],
} as const;

export type CategoryName = keyof typeof CATEGORY_LABELS;

export function CategoryIcon({ name }: { name: CategoryName }) {
  if (name === "anime") return (
    <svg viewBox="0 0 64 64" aria-hidden>
<svg viewBox="0 0 64 64" className="anime-portrait">
              <defs>
                <linearGradient id="anHair" x1=".2" y1="0" x2=".85" y2="1">
                  <stop offset="0" stopColor="#F2F5FB"/>
                  <stop offset=".45" stopColor="#C3CDDD"/>
                  <stop offset=".78" stopColor="#7E8CA4"/>
                  <stop offset="1" stopColor="#3D4658"/>
                </linearGradient>
                <linearGradient id="anHairDark" x1=".2" y1="0" x2=".9" y2="1">
                  <stop offset="0" stopColor="#8A96AC"/>
                  <stop offset=".55" stopColor="#4E5768"/>
                  <stop offset="1" stopColor="#1B2130"/>
                </linearGradient>
                <linearGradient id="anSkin" x1=".15" y1=".1" x2=".9" y2="1">
                  <stop offset="0" stopColor="#FCE7D3"/>
                  <stop offset=".5" stopColor="#F0C6A6"/>
                  <stop offset=".85" stopColor="#D49C79"/>
                  <stop offset="1" stopColor="#B07455"/>
                </linearGradient>
                <linearGradient id="anCoat" x1="0" y1="0" x2=".4" y2="1">
                  <stop offset="0" stopColor="#39435A"/>
                  <stop offset=".5" stopColor="#1A2130"/>
                  <stop offset="1" stopColor="#070A11"/>
                </linearGradient>
                <linearGradient id="anScarf" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#EF2434"/>
                  <stop offset=".55" stopColor="#C20D1D"/>
                  <stop offset="1" stopColor="#7A0410"/>
                </linearGradient>
                <linearGradient id="anRim" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#FF7C7C" stopOpacity=".95"/>
                  <stop offset=".7" stopColor="#D40E1F" stopOpacity=".35"/>
                  <stop offset="1" stopColor="#D40E1F" stopOpacity="0"/>
                </linearGradient>
                <linearGradient id="anEye" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#2E5B86"/>
                  <stop offset=".55" stopColor="#5FA8D8"/>
                  <stop offset="1" stopColor="#BFE8FF"/>
                </linearGradient>
              </defs>
              <path fill="url(#anCoat)" d="M6.5 64 C8 54.5 15 47.5 24.5 45 L39.5 45 C49 47.5 56 54.5 57.5 64 Z"/>
              <path fill="#05070C" d="M24.5 45 C26.5 49 29 51.5 32 53 C35 51.5 37.5 49 39.5 45 L36 44.6 L28 44.6 Z"/>
              <path fill="url(#anHairDark)" d="M13.6 44 C10.4 34.5 11.2 22 19 15.4 C27.5 8.2 40.5 9.4 47.2 16.6 C53.4 23.4 53.8 34.4 50.6 44 C48.4 41.6 47 39 46.2 36 C46.6 29 45.4 22.6 41 19 C36 15 27 15.2 22.6 19.6 C18.6 23.6 17.6 29.6 18.2 36 C17.4 39 15.8 41.6 13.6 44 Z"/>
              <path fill="#C08464" d="M27.6 38.5 h8.8 v7.4 c-2.8 2 -6 2 -8.8 0 Z"/>
              <path fill="#9E6749" opacity=".55" d="M27.6 38.5 h8.8 v3.4 c-2.8 1.8 -6 1.8 -8.8 0 Z"/>
              <path fill="url(#anSkin)" d="M21.8 25.4 C21.8 17.6 26.2 13.2 32 13.2 C37.8 13.2 42.2 17.6 42.2 25.4 L41.4 33.6 C40.4 39.6 36.6 43.2 32 43.2 C27.4 43.2 23.6 39.6 22.6 33.6 Z"/>
              <path fill="#B57A5A" opacity=".35" d="M22.4 30 C24.4 37.4 27.6 42 32 43 C30.4 38 29.8 34 30 29.6 Z"/>
              <path fill="#E2AC88" d="M21.4 26 c-1.9 0 -2.5 3.2 -1.3 5.7 .7 1.5 1.6 2.1 2.5 1.9 Z"/>
              <path fill="#E2AC88" d="M42.6 26 c1.9 0 2.5 3.2 1.3 5.7 -.7 1.5 -1.6 2.1 -2.5 1.9 Z"/>
              <path fill="url(#anHair)" d="M20.6 26.4 L24.2 14.4 L26.6 22.6 L30.4 11.6 L32.6 21.6 L37.2 13.6 L38.8 22.4 L43.2 17 L43.6 27 L39.6 25 L35.8 22.8 L32 25.2 L28.2 22.8 L24.4 25.2 Z"/>
              <path fill="url(#anHair)" d="M20.4 25.6 C19.4 30.6 19.8 36 21.6 41.4 L24.6 40 C22.8 35 22.4 30 23 25.4 Z"/>
              <path fill="url(#anHair)" d="M43.6 25.6 C44.6 30.6 44.2 36 42.4 41.4 L39.4 40 C41.2 35 41.6 30 41 25.4 Z"/>
              <path fill="#C08A69" opacity=".38" d="M24.4 26 L32 24 L40.6 26 L40.2 29.6 C36 27.4 28 27.4 24.8 29.6 Z"/>
              <path fill="none" stroke="#6A4A38" strokeWidth="1.1" strokeLinecap="round" d="M24.2 29.6 q3.4 -1.6 6.4 -.2"/>
              <path fill="none" stroke="#6A4A38" strokeWidth="1.1" strokeLinecap="round" d="M33.4 29.4 q3 -.8 6.4 .2"/>
              <path fill="#FFFFFF" d="M23.4 33.4 C25.2 30.8 29.2 30.4 31 33.2 C29.2 35.6 25.2 36 23.4 33.4 Z"/>
              <path fill="#FFFFFF" d="M33 33.2 C34.8 30.4 38.8 30.8 40.6 33.4 C38.8 36 34.8 35.6 33 33.2 Z"/>
              <ellipse cx="27.2" cy="33.3" rx="2.05" ry="2.5" fill="url(#anEye)"/>
              <ellipse cx="36.8" cy="33.3" rx="2.05" ry="2.5" fill="url(#anEye)"/>
              <ellipse cx="27.2" cy="33.5" rx=".95" ry="1.5" fill="#101825"/>
              <ellipse cx="36.8" cy="33.5" rx=".95" ry="1.5" fill="#101825"/>
              <circle cx="27.9" cy="32.4" r=".75" fill="#FFFFFF"/>
              <circle cx="37.5" cy="32.4" r=".75" fill="#FFFFFF"/>
              <circle cx="26.6" cy="34.4" r=".4" fill="#EAF6FF" opacity=".8"/>
              <circle cx="36.2" cy="34.4" r=".4" fill="#EAF6FF" opacity=".8"/>
              <path fill="none" stroke="#1A2030" strokeWidth="1.15" strokeLinecap="round" d="M23.2 32.6 C25.4 30.2 29.2 29.8 31.2 32.6"/>
              <path fill="none" stroke="#1A2030" strokeWidth="1.15" strokeLinecap="round" d="M32.8 32.6 C34.8 29.8 38.6 30.2 40.8 32.6"/>
              <path fill="none" stroke="#7A5A48" strokeWidth=".5" opacity=".65" d="M24.6 35.2 C26.4 36.6 29.2 36.6 30.8 35.2"/>
              <path fill="none" stroke="#7A5A48" strokeWidth=".5" opacity=".65" d="M33.2 35.2 C34.8 36.6 37.6 36.6 39.4 35.2"/>
              <path fill="none" stroke="#B87F5E" strokeWidth=".85" strokeLinecap="round" d="M32.2 35.2 l-.6 3 1.5 .4"/>
              <path fill="none" stroke="#9C5E4E" strokeWidth=".9" strokeLinecap="round" d="M29.8 40.6 q2.2 1.4 4.4 -.2"/>
              <path fill="url(#anScarf)" d="M24.5 45 C27 49.6 29.6 52 32 53.4 C34.4 52 37 49.6 39.5 45 L36.6 44.4 L32 48 L27.4 44.4 Z"/>
              <path fill="none" stroke="url(#anRim)" strokeWidth="1.3" strokeLinecap="round" d="M43.4 21.6 C46 27.6 45.6 34.4 42.4 39.8"/>
              <path fill="none" stroke="url(#anRim)" strokeWidth="1.5" strokeLinecap="round" d="M50.6 46 C54.6 50.6 56.6 56.4 57.4 63.6"/>
              <path fill="none" stroke="#FFFFFF" strokeWidth=".85" strokeLinecap="round" opacity=".6" d="M25.4 16.6 L27.2 22.4"/>
              <path fill="none" stroke="#FFFFFF" strokeWidth=".75" strokeLinecap="round" opacity=".45" d="M36.2 15.8 L37.4 21.4"/>
            </svg>
    </svg>
  );
  if (name === "bollywood") return (
    <svg viewBox="0 0 64 64" aria-hidden>
<svg viewBox="0 0 64 64">
              <defs>
                <linearGradient id="slateG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#3A3F4D"/><stop offset="1" stopColor="#1B1F2A"/>
                </linearGradient>
              </defs>
              <g transform="rotate(-9 32 16)">
                <rect x="9" y="10" width="46" height="11" rx="2.5" fill="#222631"/>
                <path d="M14 10 h7 l-4.4 11 h-7 Z" fill="#F3F5F9"/>
                <path d="M27 10 h7 l-4.4 11 h-7 Z" fill="#F3F5F9"/>
                <path d="M40 10 h7 l-4.4 11 h-7 Z" fill="#F3F5F9"/>
                <path d="M53 10 h2 v11 h-6.4 Z" fill="#F3F5F9"/>
              </g>
              <rect x="12" y="24" width="40" height="27" rx="4.5" fill="url(#slateG)"/>
              <rect x="12" y="24" width="40" height="4" rx="2" fill="rgba(255,255,255,.09)"/>
              <circle cx="32" cy="38" r="8.6" fill="#ED101F"/>
              <path d="M29.6 33.7 37.2 38 29.6 42.3 Z" fill="#FFFFFF"/>
            </svg>
    </svg>
  );
  if (name === "hollywood") return (
    <svg viewBox="0 0 64 64" aria-hidden>
<svg viewBox="0 0 64 64">
              <defs>
                <radialGradient id="reelG" cx="35%" cy="28%" r="85%">
                  <stop offset="0" stopColor="#F3F6FA"/><stop offset=".55" stopColor="#C2C9D3"/><stop offset="1" stopColor="#7B8492"/>
                </radialGradient>
              </defs>
              <circle cx="30" cy="30" r="23" fill="url(#reelG)"/>
              <circle cx="30" cy="30" r="19.5" fill="none" stroke="rgba(18,22,30,.18)" strokeWidth="1.4"/>
              <circle cx="30" cy="18" r="5.2" fill="#10131B"/>
              <circle cx="41.4" cy="26.3" r="5.2" fill="#10131B"/>
              <circle cx="37.1" cy="39.7" r="5.2" fill="#10131B"/>
              <circle cx="22.9" cy="39.7" r="5.2" fill="#10131B"/>
              <circle cx="18.6" cy="26.3" r="5.2" fill="#10131B"/>
              <circle cx="30" cy="30" r="4.6" fill="#10131B"/>
              <circle cx="30" cy="30" r="4.6" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1"/>
              <rect x="47" y="42" width="9" height="7" rx="3.5" fill="url(#reelG)" transform="rotate(40 51 45)"/>
              <circle cx="55" cy="50" r="5" fill="url(#reelG)"/>
              <circle cx="55" cy="50" r="2.2" fill="#10131B"/>
            </svg>
    </svg>
  );
  if (name === "action") return (
    <svg viewBox="0 0 64 64" className="bolt-svg" aria-hidden>
<svg viewBox="0 0 64 64" className="bolt-svg">
              <defs>
                <linearGradient id="boltG" x1="10" y1="4" x2="48" y2="60" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#FF6A4D"/><stop offset=".45" stopColor="#ED101F"/><stop offset="1" stopColor="#A80012"/>
                </linearGradient>
              </defs>
              <path fill="url(#boltG)" d="M37 2 13 34 h13 L21 62 51 26 H36 L43 2 Z"/>
              <path d="M34.5 9 21 29 h8" fill="none" stroke="rgba(255,255,255,.38)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
    </svg>
  );
  return null;
}
