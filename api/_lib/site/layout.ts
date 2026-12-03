import { COMPANY, NAV, SITE_URL } from './data'

const ASSET_VERSION = '20261204b'

export const esc = (s: string) =>
  String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!)

// 최소한의 라인 아이콘 (외부 아이콘 라이브러리 미사용)
export const icon = {
  arrowRight: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  chevronLeft: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`,
  thinLeft: `<svg viewBox="0 0 24 48" width="24" height="48" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M20 2L4 24l16 22"/></svg>`,
  thinRight: `<svg viewBox="0 0 24 48" width="24" height="48" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M4 2l16 22L4 46"/></svg>`,
  close: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>`,
  building: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M4 21V4h11v17M15 9h5v12M2 21h20M7.5 7.5h1M10.5 7.5h1M7.5 11h1M10.5 11h1M7.5 14.5h1M10.5 14.5h1M8 21v-3h3v3"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6L12 3z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M10 3.5l1.6 4.4 4.4 1.6-4.4 1.6L10 15.5l-1.6-4.4L4 9.5l4.4-1.6L10 3.5zM17.5 14l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
}

type LayoutOpts = {
  title?: string
  description?: string
  path: string
  transparentHeader?: boolean
  body: string
}

export function layout({ title, description, path, transparentHeader = false, body }: LayoutOpts): string {
  const fullTitle = title ? `${title} | ${COMPANY.name}` : `${COMPANY.name} | 경호·경비·미화 종합 관리`
  const desc = description || '주식회사 은연은 경호, 경비·보안, 미화·위생 관리, 혼잡교통유도 서비스를 제공하는 종합 관리 전문 기업입니다.'
  const isNotFound = path === '/404'
  const pageUrl = `${SITE_URL}${path === '/' ? '/' : path}`
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<!-- 검색엔진 사이트 소유권 확인 (네이버 서치어드바이저 / 구글 서치콘솔) -->
<meta name="naver-site-verification" content="92261215f3263fc0989f969e201b6e426a7164e5" />
<meta name="google-site-verification" content="0txcAEYEyL1yf0jvVMz1yhjQ853PAuFVZtgu-j320pI" />
${isNotFound ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(pageUrl)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(COMPANY.name)}">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
${isNotFound ? '' : `<meta property="og:url" content="${esc(pageUrl)}">`}
<meta property="og:image" content="${SITE_URL}/og-image.png?v=20261203">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(COMPANY.name)} EUNYEON SECURITY & FACILITY">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/logo-optimized.png">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<!-- 큰 제목 전용 글꼴: 나눔명조 ExtraBold (OFL, 상업 사용 가능) -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nanum+Myeongjo:wght@800&display=swap">
<link rel="stylesheet" href="/static/site.css?v=${ASSET_VERSION}">
</head>
<body>
<a class="skip-link" href="#main">본문 바로가기</a>
${header(path, transparentHeader)}
<main id="main">
${body}
</main>
${footer()}
<script src="/static/site.js?v=${ASSET_VERSION}" defer></script>
</body>
</html>`
}

function isActive(path: string, href: string) {
  const section = href.split('/')[1]
  return path.split('/')[1] === section
}

function header(path: string, transparent: boolean): string {
  const gnb = NAV.map(
    (item) => `
      <li class="gnb-item${isActive(path, item.href) ? ' is-active' : ''}">
        <a class="gnb-link" href="${item.href}">${esc(item.label)}</a>
        <ul class="gnb-sub">
          ${item.children.map((c) => `<li><a href="${c.href}"${c.href === path ? ' aria-current="page"' : ''}>${esc(c.label)}</a></li>`).join('')}
        </ul>
      </li>`,
  ).join('')

  const mobile = NAV.map(
    (item) => `
      <details class="m-group"${isActive(path, item.href) ? ' open' : ''}>
        <summary>${esc(item.label)}</summary>
        <ul>${item.children.map((c) => `<li><a href="${c.href}">${esc(c.label)}</a></li>`).join('')}</ul>
      </details>`,
  ).join('')

  return `
<header class="site-header${transparent ? ' is-transparent' : ''}" data-header>
  <div class="header-inner container">
    <a class="brand" href="/" aria-label="${esc(COMPANY.name)} 홈">
      <img src="/logo-optimized.png" alt="" width="36" height="36">
      <span class="brand-text"><strong>EUNYEON</strong><span>SECURITY &amp; FACILITY</span></span>
    </a>
    <nav class="gnb" aria-label="주 메뉴" data-gnb>
      <ul class="gnb-list">${gnb}</ul>
    </nav>
    <button class="menu-btn" type="button" aria-label="메뉴 열기" aria-expanded="false" data-menu-open>${icon.menu}</button>
  </div>
  <div class="mega-panel" aria-hidden="true">
    <div class="container mega-inner">
      <div class="mega-intro">
        <p class="mega-title">드러나지 않게,<br>확실하게.</p>
        <p class="mega-desc">경호 · 경비·보안 · 미화·위생 관리</p>
      </div>
    </div>
  </div>
</header>

<div class="m-drawer" data-drawer hidden>
  <div class="m-drawer-backdrop" data-menu-close></div>
  <div class="m-drawer-panel" role="dialog" aria-modal="true" aria-label="전체 메뉴">
    <div class="m-drawer-head">
      <span class="brand-text dark"><strong>EUNYEON</strong><span>SECURITY &amp; FACILITY</span></span>
      <button type="button" class="icon-btn" aria-label="메뉴 닫기" data-menu-close>${icon.close}</button>
    </div>
    <nav class="m-nav" aria-label="모바일 메뉴">${mobile}</nav>
    <div class="m-drawer-foot">
      <a href="mailto:${COMPANY.email}">${icon.mail}${COMPANY.email}</a>
    </div>
  </div>
</div>`
}

function footer(): string {
  return `
<footer class="site-footer">
  <div class="container">
    <div class="footer-top">
      <div class="footer-brand">
        <img src="/logo-optimized.png" alt="" width="40" height="40">
        <span class="brand-text light"><strong>EUNYEON</strong><span>SECURITY &amp; FACILITY</span></span>
      </div>
      <ul class="footer-links">
        ${NAV.map((n) => `<li><a href="${n.href}">${esc(n.label)}</a></li>`).join('')}
      </ul>
    </div>
    <div class="footer-info">
      <p>
        <span>상호 ${esc(COMPANY.name)}</span>
        <span>대표 ${esc(COMPANY.ceo)}</span>
        <span>주소 ${esc(COMPANY.address)}, ${esc(COMPANY.addressDetail)}</span>
      </p>
      <p>
        <span>대표전화 <a href="tel:${COMPANY.tel.replace(/-/g, '')}">${COMPANY.tel}</a></span>
        <span>이메일 <a href="mailto:${COMPANY.email}">${COMPANY.email}</a></span>
        <span>운영시간 ${esc(COMPANY.hours)} (${esc(COMPANY.emergency)})</span>
      </p>
    </div>
    <p class="copyright">© ${new Date().getFullYear()} ${esc(COMPANY.nameEn)} All rights reserved.</p>
  </div>
</footer>`
}

// 서브페이지 상단 배너 + 같은 메뉴 그룹 내 탭(LNB)
export function subHero(opts: { image: string; eyebrow: string; title: string; path: string }): string {
  const group = NAV.find((n) => isActive(opts.path, n.href))
  const tabs =
    group && group.children.length > 1
      ? `<nav class="lnb" aria-label="${esc(group.label)} 하위 메뉴"><div class="container"><ul>
          ${group.children.map((c) => `<li><a href="${c.href}"${c.href === opts.path ? ' class="is-current" aria-current="page"' : ''}>${esc(c.label)}</a></li>`).join('')}
        </ul></div></nav>`
      : ''
  return `
<section class="sub-hero" style="--hero-bg:url('${opts.image}')">
  <div class="container">
    <p class="sub-hero-eyebrow">${esc(opts.eyebrow)}</p>
    <h1 class="sub-hero-title">${esc(opts.title)}</h1>
    <ol class="breadcrumb" aria-label="현재 위치">
      <li><a href="/">홈</a></li>
      ${group ? `<li>${esc(group.label)}</li>` : ''}
      <li aria-current="page">${esc(opts.title)}</li>
    </ol>
  </div>
</section>
${tabs}`
}

export function sectionHead(eyebrow: string, title: string, desc?: string, align: 'left' | 'center' = 'left') {
  return `<div class="section-head${align === 'center' ? ' is-center' : ''}">
    <p class="eyebrow">${esc(eyebrow)}</p>
    <h2 class="section-title">${title}</h2>
    ${desc ? `<p class="section-desc">${desc}</p>` : ''}
  </div>`
}
