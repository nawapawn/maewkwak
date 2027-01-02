import React from 'react';
import type { CategoryId, ManekiPose } from './types';

export const APP_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="mkBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#58210A"/><stop offset="100%" stop-color="#422624"/></linearGradient></defs><rect width="64" height="64" rx="18" fill="url(#mkBg)"/><rect x="1.5" y="1.5" width="61" height="61" rx="16.5" fill="none" stroke="#DAC684" stroke-opacity="0.4" stroke-width="1.5"/><path d="M12 43 C7 36 6 28 9 23 C12 19 18 21 18 27 L18 42 Z" fill="#FFFDF7"/><ellipse cx="12.5" cy="27.5" rx="2.4" ry="1.8" fill="#F6B8AE"/><circle cx="10.2" cy="24.6" r="1" fill="#F6B8AE"/><circle cx="12.7" cy="23.8" r="1" fill="#F6B8AE"/><circle cx="15" cy="24.8" r="1" fill="#F6B8AE"/><path d="M17 27 C16 17 17.5 11 21 10.5 C24 10 29 14 32 16 C35 14 40 10 43 10.5 C46.5 11 48 17 47 27 C52 34 50 47 32 47 C14 47 12 34 17 27 Z" fill="#FFFDF7"/><path d="M35 16 C38 13.5 41.5 10 43.8 10.6 C47 11.4 48 18 47.4 25.5 C42 25.5 37.5 22.5 35 16 Z" fill="#FF9501"/><path d="M27.5 15.2 C30.5 14.3 33.8 14.3 36.2 15.4 C35.5 20 33.8 22 31.8 22 C29.5 22 28 19.6 27.5 15.2 Z" fill="#FF9501"/><path d="M29.4 14.8 C31.2 14.3 33.2 14.4 34.4 15 C34 17.8 33 19.2 31.8 19.2 C30.5 19.2 29.6 17.6 29.4 14.8 Z" fill="#422624"/><path d="M19.5 22 C19.2 16.8 20 13.8 21.8 13.6 C23.6 13.4 26.2 16.2 27.4 18.2 Z" fill="#C70B24"/><path d="M44.5 22 C44.8 16.8 44 13.8 42.2 13.6 C40.4 13.4 37.8 16.2 36.6 18.2 Z" fill="#C70B24"/><circle cx="25.5" cy="30.5" r="2.6" fill="#422624"/><circle cx="38.5" cy="30.5" r="2.6" fill="#422624"/><circle cx="20.5" cy="34.5" r="3.4" fill="#F9B8C0" opacity="0.85"/><circle cx="43.5" cy="34.5" r="3.4" fill="#F9B8C0" opacity="0.85"/><path d="M16.5 32.5 L20.5 33.3 M16.8 36 L20.6 35.3 M47.5 32.5 L43.5 33.3 M47.2 36 L43.4 35.3" stroke="#422624" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="32" cy="32.2" rx="2.1" ry="1.5" fill="#422624"/><path d="M28.6 34.4 Q30.3 36.8 32 34.4 Q33.7 36.8 35.4 34.4" fill="none" stroke="#422624" stroke-width="1.6" stroke-linecap="round"/><path d="M22 46 C22 55 42 55 42 46 Z" fill="#437C37"/><path d="M19 45 Q32 51 45 45" fill="none" stroke="#C70B24" stroke-width="4.2" stroke-linecap="round"/><circle cx="32" cy="49.5" r="4.6" fill="#FFED6F"/><line x1="28.2" y1="50" x2="35.8" y2="50" stroke="#EDAE48" stroke-width="1.2"/><circle cx="32" cy="51.8" r="1.1" fill="#58210A"/></svg>`;

export function renderIconPngDataUrl(size: number): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      const svgBlob = new Blob([APP_ICON_SVG], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        ctx?.drawImage(img, 0, 0, size, size);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/png'));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    } catch {
      resolve(null);
    }
  });
}

function getManekiMarkup(pose: ManekiPose): string {
  if (pose === 'mini') {
    return APP_ICON_SVG.replace('<svg ', '<svg class="w-full h-full" aria-hidden="true" ');
  }

  const stars = `
    <path class="mk-star-1" d="M28 22 L31 31 L40 34 L31 37 L28 46 L25 37 L16 34 L25 31 Z" fill="#FFED6F"/>
    <path class="mk-star-2" d="M174 34 L176.5 41.5 L184 44 L176.5 46.5 L174 54 L171.5 46.5 L164 44 L171.5 41.5 Z" fill="#FFED6F"/>
    <path class="mk-star-3" d="M24 128 L26 134 L32 136 L26 138 L24 144 L22 138 L16 136 L22 134 Z" fill="#FFED6F"/>
  `;

  const tail = `
    <g class="mk-tail">
      <path d="M148 158 C170 156 184 140 182 124 C180 112 167 110 163 121 C160 130 156 142 145 146 Z" fill="#FF9501"/>
      <path d="M181 124 C179 113 168 111 164 120 C168 124 175 126 181 124 Z" fill="#422624"/>
      <ellipse cx="163" cy="138" rx="5.5" ry="4" transform="rotate(-24 163 138)" fill="#422624"/>
    </g>
  `;

  const collarAndBib = `
    <path d="M68 112 C68 148 132 148 132 112 Z" fill="#437C37"/>
    <path d="M60 109 Q100 128 140 109" fill="none" stroke="#C70B24" stroke-width="11" stroke-linecap="round"/>
    <g class="mk-bell">
      <circle cx="100" cy="123" r="13.5" fill="#FFED6F"/>
      <path d="M92 117 Q96 113 101 114" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.85"/>
      <path d="M86.5 124.5 Q100 128.5 113.5 124.5" fill="none" stroke="#EDAE48" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="100" cy="129.5" r="2.8" fill="#58210A"/>
      <line x1="100" y1="131" x2="100" y2="136" stroke="#58210A" stroke-width="2.4" stroke-linecap="round"/>
    </g>
  `;

  const headBase = (eyeMarkup: string, mouthMarkup: string, cls = 'mk-head') => `
    <g class="${cls}">
      <path d="M53 56 C51 28 56 15 65 14 C72 13 84 22 92 28 C96 27 104 27 108 28 C116 22 128 13 135 14 C144 15 149 28 147 56 C163 72 158 112 100 112 C42 112 37 72 53 56 Z" fill="#FFFDF7"/>
      <path d="M111 28 C119 21 129 13.5 136 14.5 C144 15.8 149 29 147.5 52 C131 53 118 44 111 28 Z" fill="#FF9501"/>
      <path d="M84 27.5 C94 25.5 104 25.5 113 27.5 C111 40 105 46 98.5 46 C91 46 86 40 84 27.5 Z" fill="#FF9501"/>
      <path d="M90 27 C96 25.8 102 25.8 107 27 C106 34.5 102.5 38.5 98.5 38.5 C94 38.5 91 34.5 90 27 Z" fill="#422624"/>
      <path d="M60 44 C59 30 62 22 67 21.5 C71.5 21 79 28 82.5 34 Z" fill="#C70B24"/>
      <path d="M140 44 C141 30 138 22 133 21.5 C128.5 21 121 28 117.5 34 Z" fill="#C70B24"/>
      <circle cx="67" cy="84" r="10.5" fill="#F9B8C0" opacity="0.82"/>
      <circle cx="133" cy="84" r="10.5" fill="#F9B8C0" opacity="0.82"/>
      <path d="M51 77 L64 80 M52 88 L64 85 M149 77 L136 80 M148 88 L136 85" stroke="#422624" stroke-width="3" stroke-linecap="round"/>
      ${eyeMarkup}
      <ellipse cx="100" cy="77" rx="5.2" ry="3.8" fill="#422624"/>
      ${mouthMarkup}
    </g>
  `;

  const normalEyes = `<g class="mk-eyes"><circle cx="80" cy="72" r="6.2" fill="#422624"/><circle cx="120" cy="72" r="6.2" fill="#422624"/><circle cx="78" cy="70" r="1.8" fill="#FFFFFF"/><circle cx="118" cy="70" r="1.8" fill="#FFFFFF"/></g>`;
  const happyEyes = `<g><path d="M71 74 Q80 63 89 74" fill="none" stroke="#422624" stroke-width="4.5" stroke-linecap="round"/><path d="M111 74 Q120 63 129 74" fill="none" stroke="#422624" stroke-width="4.5" stroke-linecap="round"/></g>`;
  const happyMouth = `<path d="M89 83 Q94.5 90 100 83 Q105.5 90 111 83" fill="none" stroke="#422624" stroke-width="3.4" stroke-linecap="round"/><path d="M92 85 Q100 101 108 85 Z" fill="#C70B24"/><ellipse cx="100" cy="93.5" rx="5.2" ry="3.4" fill="#F28482"/>`;
  const curiousMouth = `<ellipse cx="100" cy="88" rx="4.6" ry="6.2" fill="#422624"/><ellipse cx="100" cy="91.2" rx="3" ry="2.2" fill="#F28482"/>`;

  if (pose === 'cheer') {
    return `<svg viewBox="0 0 200 200" class="w-full h-full mk-svg" aria-hidden="true">
      ${stars}${tail}
      <g class="mk-cheer-leg-l">
        <ellipse cx="62" cy="166" rx="18" ry="15" transform="rotate(-24 62 166)" fill="#FFFDF7"/>
        <ellipse cx="59" cy="168" rx="7.5" ry="6" transform="rotate(-24 59 168)" fill="#E3CEBD"/>
        <path d="M47 161 L51 166 M53 155 L57 160 M61 153 L64 158" stroke="#DEC5B0" stroke-width="2.5" stroke-linecap="round"/>
      </g>
      <g class="mk-cheer-leg-r">
        <ellipse cx="136" cy="169" rx="17" ry="14" transform="rotate(20 136 169)" fill="#FFFDF7"/>
        <path d="M128 176 L131 170 M136 178 L138 171 M144 175 L145 169" stroke="#DEC5B0" stroke-width="2.5" stroke-linecap="round"/>
      </g>
      <path d="M52 118 C46 150 56 176 100 176 C144 176 154 150 148 118 C144 102 56 102 52 118 Z" fill="#FFFDF7"/>
      <path d="M148 134 C138 136 134 148 140 160 C145 156 150 146 148 134 Z" fill="#FF9501"/>
      <path d="M148 139 C143 141 141 148 144 155 C147 152 149 146 148 139 Z" fill="#422624"/>
      ${collarAndBib}
      <g class="mk-cheer-arm-l">
        <path d="M56 116 C35 110 18 90 22 72 C26 58 44 60 50 76 L62 104 Z" fill="#FFFDF7"/>
        <path d="M27 89 C34 86 43 92 43 102 C36 106 28 100 27 89 Z" fill="#FF9501"/>
        <path d="M29 93 C34 91 39 95 38 101 C34 102 30 98 29 93 Z" fill="#422624"/>
        <ellipse cx="33" cy="75" rx="6" ry="4.5" transform="rotate(-18 33 75)" fill="#E8CFC0"/>
      </g>
      <g class="mk-cheer-arm-r">
        <path d="M144 116 C165 110 182 90 178 72 C174 58 156 60 150 76 L138 104 Z" fill="#FFFDF7"/>
        <path d="M173 89 C166 86 157 92 157 102 C164 106 172 100 173 89 Z" fill="#FF9501"/>
        <path d="M171 93 C166 91 161 95 162 101 C166 102 170 98 171 93 Z" fill="#422624"/>
        <ellipse cx="167" cy="75" rx="6" ry="4.5" transform="rotate(18 167 75)" fill="#E8CFC0"/>
      </g>
      ${headBase(happyEyes, happyMouth)}
    </svg>`;
  }

  if (pose === 'think') {
    return `<svg viewBox="0 0 200 200" class="w-full h-full mk-svg" aria-hidden="true">
      ${tail}
      <g class="mk-leg-l">
        <ellipse cx="62" cy="166" rx="20" ry="15" transform="rotate(-12 62 166)" fill="#FFFDF7"/>
        <path d="M51 172 L53 164 M60 174 L61 165 M69 173 L69 165" stroke="#DEC5B0" stroke-width="2.6" stroke-linecap="round"/>
      </g>
      <g class="mk-leg-r">
        <ellipse cx="132" cy="168" rx="19" ry="15" transform="rotate(12 132 168)" fill="#FFFDF7"/>
        <path d="M123 175 L125 167 M132 176 L133 168 M140 174 L140 167" stroke="#DEC5B0" stroke-width="2.6" stroke-linecap="round"/>
      </g>
      <path d="M52 118 C46 154 58 178 100 178 C142 178 154 154 148 118 C144 102 56 102 52 118 Z" fill="#FFFDF7"/>
      <path d="M53 134 C62 137 64 150 58 160 C53 156 50 144 53 134 Z" fill="#FF9501"/>
      <path d="M53 140 C58 142 59 149 56 155 C53 152 51 146 53 140 Z" fill="#422624"/>
      ${collarAndBib}
      <g class="mk-think-arm-l">
        <path d="M58 118 C42 126 42 146 56 152 C68 156 78 146 76 135 C74 126 66 122 58 118 Z" fill="#FFFDF7" stroke="#E8D8C8" stroke-width="1.5"/>
      </g>
      ${headBase(normalEyes, curiousMouth, 'mk-think-head')}
      <g class="mk-think-arm-r">
        <path d="M142 124 C156 112 152 92 136 90 C124 89 118 100 122 114 L128 134 Z" fill="#FFFDF7" stroke="#E8D8C8" stroke-width="1.8"/>
        <path d="M146 108 C140 107 135 113 137 120 C142 121 148 116 146 108 Z" fill="#FF9501"/>
        <circle cx="142" cy="114" r="3.2" fill="#422624"/>
      </g>
    </svg>`;
  }

  return `<svg viewBox="0 0 200 200" class="w-full h-full mk-svg" aria-hidden="true">
    ${stars}${tail}
    <g class="mk-leg-l">
      <ellipse cx="68" cy="174" rx="19" ry="12" fill="#FFFDF7"/>
      <path d="M58 179 L60 172 M68 180 L68 172 M77 179 L76 172" stroke="#DEC5B0" stroke-width="2.6" stroke-linecap="round"/>
    </g>
    <g class="mk-leg-r">
      <ellipse cx="132" cy="174" rx="19" ry="12" fill="#FFFDF7"/>
      <path d="M123 179 L124 172 M132 180 L132 172 M141 179 L140 172" stroke="#DEC5B0" stroke-width="2.6" stroke-linecap="round"/>
    </g>
    <path d="M50 116 C42 152 54 178 100 178 C146 178 158 152 150 116 C146 100 54 100 50 116 Z" fill="#FFFDF7"/>
    <path d="M49 138 C59 140 62 152 56 164 C50 160 46 148 49 138 Z" fill="#FF9501"/>
    <path d="M49 144 C55 146 57 153 53 159 C50 156 48 150 49 144 Z" fill="#422624"/>
    <path d="M151 138 C141 140 138 152 144 164 C150 160 154 148 151 138 Z" fill="#FF9501"/>
    <path d="M151 144 C145 146 143 153 147 159 C150 156 152 150 151 144 Z" fill="#422624"/>
    ${collarAndBib}
    <g class="mk-arm-beckon">
      <path d="M54 122 C32 114 22 86 24 64 C26 48 46 47 50 64 L58 108 Z" fill="#FFFDF7"/>
      <path d="M27 88 C36 86 44 94 43 106 C35 110 27 102 27 88 Z" fill="#FF9501"/>
      <path d="M28 93 C34 92 39 97 38 104 C33 105 28 100 28 93 Z" fill="#422624"/>
      <ellipse cx="37" cy="68" rx="6.8" ry="5" fill="#F6B8AE"/>
      <circle cx="30" cy="60" r="2.7" fill="#F6B8AE"/>
      <circle cx="37" cy="57.5" r="2.8" fill="#F6B8AE"/>
      <circle cx="44" cy="60" r="2.7" fill="#F6B8AE"/>
    </g>
    <g class="mk-arm-coin">
      <rect x="102" y="132" width="38" height="52" rx="19" transform="rotate(14 121 158)" fill="#EDAE48"/>
      <rect x="107" y="137" width="28" height="42" rx="14" transform="rotate(14 121 158)" fill="#FFED6F" opacity="0.55"/>
      <path d="M114 148 L128 151 M112 156 L126 159 M110 164 L124 167" stroke="#D98A1C" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M148 116 C160 124 156 144 138 148 C126 150 118 144 120 135 C122 128 134 124 144 118 Z" fill="#FFFDF7" stroke="#E8D8C8" stroke-width="1.5"/>
    </g>
    ${headBase(normalEyes, happyMouth)}
  </svg>`;
}

export const ManekiSVG: React.FC<{ pose?: ManekiPose; className?: string }> = React.memo(({ pose = 'beckon', className = 'w-full h-full' }) => (
  <div className={className} dangerouslySetInnerHTML={{ __html: getManekiMarkup(pose) }} />
));

export const CategoryIconSVG: React.FC<{ id: CategoryId; className?: string }> = React.memo(({ id, className = 'w-9 h-9' }) => {
  if (id === 'food') {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect width="36" height="36" rx="12" fill="#FFF4E0" />
        <path d="M9 19H27C27 24 23 27.5 18 27.5C13 27.5 9 24 9 19Z" fill="#FF9501" />
        <path d="M13 14V10.5M18 14V9.5M23 14V10.5" stroke="#58210A" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'transport') {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect width="36" height="36" rx="12" fill="#FFF7E4" />
        <rect x="9" y="10" width="18" height="14" rx="4" fill="#D98A1C" />
        <rect x="12" y="13" width="12" height="5" rx="1.5" fill="#FFFDF7" />
        <circle cx="13" cy="21.5" r="1.5" fill="#FFED6F" />
        <circle cx="23" cy="21.5" r="1.5" fill="#FFED6F" />
        <path d="M12 24V26.5M24 24V26.5" stroke="#58210A" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'shopping') {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect width="36" height="36" rx="12" fill="#F7EFE6" />
        <path d="M10 14H26L24.8 26.2C24.7 27.2 23.8 28 22.8 28H13.2C12.2 28 11.3 27.2 11.2 26.2L10 14Z" fill="#58210A" />
        <path d="M14 14V12C14 9.8 15.8 8 18 8C20.2 8 22 9.8 22 12V14" stroke="#58210A" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="15" cy="18" r="1.3" fill="#FFED6F" />
        <circle cx="21" cy="18" r="1.3" fill="#FFED6F" />
      </svg>
    );
  }
  if (id === 'bills') {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect width="36" height="36" rx="12" fill="#FDECEC" />
        <rect x="10" y="8" width="16" height="20" rx="4" fill="#C70B24" />
        <line x1="14" y1="14" x2="22" y2="14" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        <line x1="14" y1="19" x2="20" y2="19" stroke="#FFED6F" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'health') {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect width="36" height="36" rx="12" fill="#ECF6EA" />
        <rect x="9" y="10" width="18" height="16" rx="5" fill="#437C37" />
        <path d="M18 14V22M14 18H22" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'salary' || id === 'freelance' || id === 'bonus') {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect width="36" height="36" rx="12" fill="#ECF6EA" />
        <circle cx="18" cy="18" r="9.5" fill="#437C37" />
        <path d="M18 13V23M14.5 16.5L18 13L21.5 16.5" stroke="#FFED6F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="12" fill="#F2EEE8" />
      <circle cx="13" cy="18" r="2.2" fill="#6E5A54" />
      <circle cx="18" cy="18" r="2.2" fill="#6E5A54" />
      <circle cx="23" cy="18" r="2.2" fill="#6E5A54" />
    </svg>
  );
});

export const TourScreenshotSVG: React.FC<{ stepIndex: number }> = ({ stepIndex }) => {
  if (stepIndex === 0) {
    return (
      <svg viewBox="0 0 320 210" className="w-full h-auto" aria-hidden="true">
        <rect x="60" y="6" width="200" height="198" rx="22" fill="#FFFDF7" stroke="#422624" strokeWidth="3" />
        <circle cx="80" cy="24" r="7" fill="#422624" />
        <rect x="92" y="20" width="38" height="8" rx="4" fill="#422624" opacity="0.7" />
        <rect x="208" y="18" width="38" height="12" rx="6" fill="#422624" />
        <rect x="74" y="38" width="172" height="62" rx="14" fill="#422624" />
        <rect x="86" y="48" width="44" height="8" rx="4" fill="#FFED6F" opacity="0.9" />
        <rect x="86" y="63" width="76" height="16" rx="5" fill="#FFFFFF" />
        <path d="M206 58 L203 48 L213 54 Z" fill="#FFFFFF" />
        <path d="M230 58 L233 48 L223 54 Z" fill="#FFFFFF" />
        <circle cx="218" cy="69" r="16" fill="#FFFFFF" />
        <circle cx="213" cy="67" r="2.2" fill="#422624" />
        <circle cx="223" cy="67" r="2.2" fill="#422624" />
        <path d="M213 73 Q218 78 223 73" fill="none" stroke="#422624" strokeWidth="2" strokeLinecap="round" />
        <rect x="208" y="79" width="20" height="4" rx="2" fill="#C70B24" />
        <circle cx="218" cy="82" r="2.6" fill="#FFED6F" />
        <rect x="74" y="110" width="172" height="19" rx="7" fill="#FFFFFF" stroke="#DAC684" strokeWidth="1.2" />
        <rect x="82" y="115" width="10" height="9" rx="3" fill="#FF9501" />
        <rect x="98" y="117" width="60" height="5" rx="2.5" fill="#422624" opacity="0.65" />
        <rect x="74" y="133" width="172" height="19" rx="7" fill="#FFFFFF" stroke="#DAC684" strokeWidth="1.2" />
        <rect x="82" y="138" width="10" height="9" rx="3" fill="#C70B24" />
        <rect x="98" y="140" width="52" height="5" rx="2.5" fill="#422624" opacity="0.65" />
        <rect x="74" y="156" width="172" height="19" rx="7" fill="#FFFFFF" stroke="#DAC684" strokeWidth="1.2" />
        <rect x="82" y="161" width="10" height="9" rx="3" fill="#437C37" />
        <rect x="98" y="163" width="68" height="5" rx="2.5" fill="#422624" opacity="0.65" />
        <rect x="69" y="106" width="182" height="74" rx="12" fill="none" stroke="#FF9501" strokeWidth="2.5" strokeDasharray="5 3" className="pulse-ring" />
        <rect x="74" y="184" width="172" height="12" rx="6" fill="#DAC684" opacity="0.35" />
        <circle cx="160" cy="187" r="9" fill="#FF9501" stroke="#FFFDF7" strokeWidth="2" />
      </svg>
    );
  }
  if (stepIndex === 1) {
    return (
      <svg viewBox="0 0 320 210" className="w-full h-auto" aria-hidden="true">
        <rect x="60" y="6" width="200" height="198" rx="22" fill="#FFFDF7" stroke="#422624" strokeWidth="3" />
        <rect x="76" y="22" width="84" height="10" rx="5" fill="#422624" />
        <rect x="206" y="19" width="40" height="16" rx="8" fill="#FF9501" />
        <rect x="74" y="44" width="82" height="36" rx="10" fill="#FFFFFF" stroke="#DAC684" strokeWidth="1.2" />
        <rect x="84" y="57" width="46" height="10" rx="4" fill="#C70B24" />
        <rect x="164" y="44" width="82" height="36" rx="10" fill="#FFFFFF" stroke="#DAC684" strokeWidth="1.2" />
        <rect x="174" y="57" width="46" height="10" rx="4" fill="#422624" />
        <rect x="74" y="92" width="172" height="52" rx="12" fill="#FFFFFF" stroke="#DAC684" strokeWidth="1.4" />
        <rect x="86" y="103" width="76" height="8" rx="4" fill="#422624" />
        <rect x="86" y="120" width="148" height="7" rx="3.5" fill="#DAC684" opacity="0.4" />
        <rect x="86" y="120" width="90" height="7" rx="3.5" fill="#437C37" />
        <rect x="190" y="99" width="46" height="16" rx="8" fill="#437C37" />
        <path d="M206 107 L211 111 L219 103" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="74" y="152" width="172" height="28" rx="10" fill="#FFFFFF" stroke="#DAC684" strokeWidth="1.2" />
        <rect x="86" y="162" width="66" height="7" rx="3.5" fill="#422624" opacity="0.7" />
        <rect x="194" y="158" width="42" height="16" rx="8" fill="#422624" />
      </svg>
    );
  }
  if (stepIndex === 2) {
    return (
      <svg viewBox="0 0 320 210" className="w-full h-auto" aria-hidden="true">
        <rect x="60" y="6" width="200" height="198" rx="22" fill="#422624" stroke="#422624" strokeWidth="3" />
        <rect x="76" y="22" width="168" height="36" rx="10" fill="#58210A" opacity="0.6" />
        <rect x="63" y="72" width="194" height="129" rx="20" fill="#FFFFFF" />
        <rect x="140" y="80" width="40" height="5" rx="2.5" fill="#DAC684" />
        <rect x="78" y="96" width="164" height="20" rx="8" fill="#FFFDF7" stroke="#FF9501" strokeWidth="1.5" />
        <rect x="78" y="122" width="164" height="20" rx="8" fill="#FFFDF7" stroke="#DAC684" strokeWidth="1.2" />
        <rect x="78" y="148" width="80" height="20" rx="8" fill="#FFFDF7" stroke="#DAC684" strokeWidth="1.2" />
        <rect x="164" y="148" width="78" height="20" rx="8" fill="#FFFDF7" stroke="#DAC684" strokeWidth="1.2" />
        <rect x="78" y="174" width="164" height="19" rx="9" fill="#FF9501" />
        <circle cx="160" cy="48" r="21" fill="none" stroke="#FFED6F" strokeWidth="2.5" strokeDasharray="4 3" className="pulse-ring" />
        <circle cx="160" cy="48" r="14" fill="#FF9501" />
        <path d="M160 42 V54 M154 48 H166" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 210" className="w-full h-auto" aria-hidden="true">
      <rect x="60" y="6" width="200" height="198" rx="22" fill="#FFFDF7" stroke="#422624" strokeWidth="3" />
      <rect x="74" y="18" width="90" height="12" rx="6" fill="#422624" />
      <circle cx="204" cy="24" r="10" fill="#FFFFFF" stroke="#FF9501" strokeWidth="2" />
      <circle cx="209" cy="19" r="3" fill="#437C37" />
      <rect x="219" y="14" width="28" height="20" rx="10" fill="#422624" />
      <rect x="74" y="48" width="172" height="58" rx="14" fill="#FFED6F" fillOpacity="0.35" stroke="#EDAE48" strokeWidth="1.5" />
      <rect x="86" y="59" width="84" height="9" rx="4" fill="#422624" />
      <rect x="86" y="79" width="148" height="18" rx="9" fill="#C70B24" />
      <rect x="74" y="118" width="172" height="36" rx="12" fill="#437C37" />
      <rect x="108" y="132" width="104" height="8" rx="4" fill="#FFFFFF" />
      <rect x="102" y="168" width="116" height="22" rx="11" fill="#FFFFFF" stroke="#DAC684" strokeWidth="1.2" />
      <circle cx="118" cy="179" r="4" fill="#437C37" />
      <rect x="128" y="176" width="74" height="6" rx="3" fill="#422624" opacity="0.65" />
      <circle cx="204" cy="24" r="16" fill="none" stroke="#FF9501" strokeWidth="2.2" strokeDasharray="4 2" className="pulse-ring" />
    </svg>
  );
};
