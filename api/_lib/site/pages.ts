import { COMPANY, CONTACT_SERVICE_OPTIONS, HERO_SLIDES, SERVICES } from './data'
import { GALLERY_CATEGORIES, type GalleryItem, loadGallery } from './gallery'
import { esc, icon, layout, sectionHead, subHero } from './layout'

const telHref = `tel:${COMPANY.tel.replace(/-/g, '')}`
const fullAddress = `${COMPANY.address}, ${COMPANY.addressDetail}`

// -------------------------------------------------------------------------------------
// 공통 조각
// -------------------------------------------------------------------------------------
const galleryCards = (items: GalleryItem[]) =>
  items
    .map(
      (g, i) => `
    <li class="g-item" data-category="${esc(g.category)}">
      <button type="button" class="g-card" data-lightbox-index="${i}" aria-label="${esc(g.title)} 크게 보기">
        <span class="g-thumb"><img src="${g.src}" alt="${esc(g.title)}" loading="lazy" decoding="async"></span>
        <span class="g-meta">
          <span class="g-cat">${esc(g.category)}</span>
          <span class="g-title">${esc(g.title)}</span>
          <span class="g-date">${esc(g.date.replace(/-/g, '.'))}</span>
        </span>
      </button>
    </li>`,
    )
    .join('')

const lightbox = (items: GalleryItem[]) => `
<div class="lightbox" data-lightbox hidden role="dialog" aria-modal="true" aria-label="사진 크게 보기">
  <button type="button" class="lb-close" data-lb-close aria-label="닫기">${icon.close}</button>
  <button type="button" class="lb-nav lb-prev" data-lb-prev aria-label="이전 사진">${icon.chevronLeft}</button>
  <figure class="lb-figure">
    <img data-lb-img alt="">
    <figcaption><span class="lb-cat" data-lb-cat></span><span data-lb-title></span><span class="lb-count" data-lb-count></span></figcaption>
  </figure>
  <button type="button" class="lb-nav lb-next" data-lb-next aria-label="다음 사진">${icon.chevronRight}</button>
  <script type="application/json" data-lb-items>${JSON.stringify(items.map((g) => ({ src: g.src, title: g.title, category: g.category }))).replace(/</g, '\\u003c')}</script>
</div>`

const ctaBand = () => `
<section class="cta-band">
  <div class="container cta-inner">
    <div>
      <p class="eyebrow light">Contact</p>
      <h2 class="cta-title">현장에 맞는 운영 방안이 필요하신가요?</h2>
      <p class="cta-desc">담당자가 요청 내용을 확인한 뒤 빠르게 연락드리겠습니다.</p>
    </div>
    <div class="cta-actions">
      <a class="btn btn-light" href="/contact">온라인 문의 ${icon.arrowRight}</a>
      <a class="btn btn-outline-light" href="${telHref}">${icon.phone} ${COMPANY.tel}</a>
    </div>
  </div>
</section>`

// -------------------------------------------------------------------------------------
// 메인
// -------------------------------------------------------------------------------------
export function homePage(): string {
  const slides = HERO_SLIDES.map(
    (s, i) => `
    <div class="hero-slide${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="slide" aria-label="${i + 1} / ${HERO_SLIDES.length}"${i === 0 ? '' : ' aria-hidden="true"'}>
      <img class="hero-img" src="${s.image}" alt="" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      <div class="hero-overlay"></div>
      <div class="container hero-content">
        <p class="hero-eyebrow">${esc(s.eyebrow)}</p>
        <${i === 0 ? 'h1' : 'p'} class="hero-title">${s.title}</${i === 0 ? 'h1' : 'p'}>
        <p class="hero-desc">${esc(s.desc)}</p>
      </div>
    </div>`,
  ).join('')

  const dots = HERO_SLIDES.map(
    (s, i) =>
      `<button type="button" class="hero-dot${i === 0 ? ' is-active' : ''}" data-hero-dot="${i}" aria-label="${i + 1}번 슬라이드: ${esc(s.eyebrow)}"><span></span></button>`,
  ).join('')

  // 메인 바로가기 카드 (국문/영문 제목만 표시)
  const shortcuts = [
    { ko: '회사소개', en: 'COMPANY', href: '/about', image: '/images/hero-building.jpg' },
    { ko: '사업분야', en: 'BUSINESS', href: '/business/escort', image: '/images/home-business.jpg' },
    { ko: '고객문의', en: 'CONTACT', href: '/contact', image: '/images/hero-glass.jpg' },
  ]
  const shortcutCards = shortcuts
    .map(
      (c) => `
    <li>
      <a class="sc-card" href="${c.href}">
        <img src="${c.image}" alt="" loading="lazy" decoding="async">
        <span class="sc-overlay"></span>
        <span class="sc-text"><span class="sc-ko">${esc(c.ko)}</span><span class="sc-en">${esc(c.en)}</span></span>
      </a>
    </li>`,
    )
    .join('')

  // 퀵 메뉴 바
  const quickLinks = [
    { label: '인사말 및 회사현황', href: '/about', svg: icon.building },
    { label: '경비·보안', href: '/business/security', svg: icon.shield },
    { label: '시설·미화 관리', href: '/business/cleaning', svg: icon.sparkle },
    { label: '오시는 길', href: '/about/location', svg: icon.pin },
    { label: '온라인 문의', href: '/contact', svg: icon.mail },
  ]
  const quickBar = quickLinks.map((q) => `<li><a href="${q.href}">${q.svg}<span>${esc(q.label)}</span></a></li>`).join('')

  const body = `
<section class="hero" aria-roledescription="carousel" aria-label="주요 소개" data-hero>
  <div class="hero-track" data-hero-track>${slides}</div>
  <button type="button" class="hero-arrow hero-prev" data-hero-prev aria-label="이전 슬라이드">${icon.thinLeft}</button>
  <button type="button" class="hero-arrow hero-next" data-hero-next aria-label="다음 슬라이드">${icon.thinRight}</button>
  <div class="hero-controls container">
    <div class="hero-dots">${dots}</div>
  </div>
</section>

<section class="home-service">
  <div class="container">
    <div class="home-service-head">
      <h2 class="home-service-title">EUNYEON SERVICE</h2>
      <p class="home-service-desc">현장 중심의 체계적인 관리로 고객의 안전과 가치를 지킵니다.</p>
    </div>
    <ul class="sc-grid">${shortcutCards}</ul>
  </div>
</section>

<nav class="quick-bar" aria-label="바로가기">
  <div class="container">
    <ul>${quickBar}</ul>
  </div>
</nav>`

  return layout({ path: '/', transparentHeader: true, body })
}

// -------------------------------------------------------------------------------------
// 회사소개 - 인사말 및 회사현황
// -------------------------------------------------------------------------------------
export function aboutPage(): string {
  const rows: [string, string][] = [
    ['상호', `${COMPANY.name} (${COMPANY.nameEn})`],
    ['대표자', COMPANY.ceo],
    ['사업분야', SERVICES.map((s) => s.title).join(' · ')],
    ['소재지', fullAddress],
    ['대표전화', COMPANY.tel],
    ['이메일', COMPANY.email],
    ['운영시간', `${COMPANY.hours} / ${COMPANY.emergency}`],
  ]
  const body = `
${subHero({ image: '/images/hero-building.jpg', eyebrow: 'Company', title: '인사말 및 회사현황', path: '/about' })}

<section class="section">
  <div class="container greeting">
    <div class="greeting-head">
      <p class="eyebrow">Greeting</p>
      <h2 class="section-title">드러나지 않지만<br>확실하게 지킵니다.</h2>
    </div>
    <div class="greeting-body">
      <p class="lead">안녕하십니까, 주식회사 은연입니다.</p>
      <p>저희는 과도한 노출이나 과장된 경계 대신, 필요한 순간 가장 먼저 반응하는 정밀하고 은밀한 보안체계가 진정한 안전을 만든다고 믿습니다.</p>
      <p>그렇기 때문에 드러나지 않지만 확실하게 의뢰인을 항상 지켜드리고 있습니다.</p>
      <p class="signature">주식회사 은연 대표 <strong>${esc(COMPANY.ceo)}</strong></p>
    </div>
  </div>
</section>

<section class="section section-soft">
  <div class="container">
    ${sectionHead('Overview', '회사현황')}
    <table class="info-table">
      <tbody>
        ${rows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}
      </tbody>
    </table>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead('Business', '주요 사업')}
    <ul class="biz-list">
      ${SERVICES.map((s) => `<li><a href="/business/${s.slug}"><span class="biz-list-title">${esc(s.title)}</span><span class="biz-list-desc">${esc(s.summary)}</span>${icon.arrowRight}</a></li>`).join('')}
    </ul>
  </div>
</section>

${ctaBand()}`
  return layout({ title: '인사말 및 회사현황', path: '/about', body })
}

// -------------------------------------------------------------------------------------
// 회사소개 - 오시는 길
// -------------------------------------------------------------------------------------
export function locationPage(): string {
  const q = encodeURIComponent(COMPANY.address)
  const body = `
${subHero({ image: '/images/hero-glass.jpg', eyebrow: 'Location', title: '오시는 길', path: '/about/location' })}

<section class="section">
  <div class="container">
    <div class="map-wrap">
      <iframe title="${esc(COMPANY.name)} 위치 지도" src="https://maps.google.com/maps?q=${q}&hl=ko&z=17&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    </div>
    <div class="location-grid">
      <div class="location-item">${icon.pin}<div><h3>주소</h3><p>${esc(fullAddress)}</p></div></div>
      <div class="location-item">${icon.phone}<div><h3>대표전화</h3><p><a href="${telHref}">${COMPANY.tel}</a></p></div></div>
      <div class="location-item">${icon.mail}<div><h3>이메일</h3><p><a href="mailto:${COMPANY.email}">${COMPANY.email}</a></p></div></div>
      <div class="location-item">${icon.clock}<div><h3>운영시간</h3><p>${esc(COMPANY.hours)}<br><span class="muted">${esc(COMPANY.emergency)}</span></p></div></div>
    </div>
    <div class="map-links">
      <a class="btn btn-outline" href="https://map.naver.com/p/search/${q}" target="_blank" rel="noopener">네이버 지도에서 보기</a>
      <a class="btn btn-outline" href="https://map.kakao.com/?q=${q}" target="_blank" rel="noopener">카카오맵에서 보기</a>
    </div>
  </div>
</section>`
  return layout({ title: '오시는 길', path: '/about/location', body })
}

// -------------------------------------------------------------------------------------
// 사업분야 상세
// -------------------------------------------------------------------------------------
export function businessPage(slug: string): string | null {
  const s = SERVICES.find((x) => x.slug === slug)
  if (!s) return null
  const path = `/business/${s.slug}`
  const body = `
${subHero({ image: s.image, eyebrow: s.titleEn, title: s.title, path })}

<section class="section">
  <div class="container biz-intro">
    <div class="biz-intro-text">
      <p class="eyebrow">${esc(s.titleEn)}</p>
      <h2 class="section-title">${esc(s.headline)}</h2>
      ${s.intro.map((p) => `<p>${esc(p)}</p>`).join('')}
    </div>
    <div class="biz-intro-img"><img src="${s.image}" alt="${esc(s.title)} 현장" loading="lazy" decoding="async"></div>
  </div>
</section>

<section class="section section-soft">
  <div class="container">
    ${sectionHead('Service', '주요 업무')}
    <ul class="feature-grid">
      ${s.features.map((f, i) => `<li class="feature"><span class="feature-no">${String(i + 1).padStart(2, '0')}</span><h3>${esc(f.title)}</h3><p>${esc(f.desc)}</p></li>`).join('')}
    </ul>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead('Field', '주요 적용 현장')}
    <ul class="field-list">${s.fields.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
  </div>
</section>

${ctaBand()}`
  return layout({ title: s.title, description: `${COMPANY.name} ${s.title} - ${s.summary}`, path, body })
}

// -------------------------------------------------------------------------------------
// 갤러리
// -------------------------------------------------------------------------------------
export async function galleryPage(): Promise<string> {
  const GALLERY = await loadGallery()
  const hasSample = GALLERY.some((g) => g.sample)
  const body = `
${subHero({ image: '/images/hero-cctv.jpg', eyebrow: 'Gallery', title: '현장 활동 사진', path: '/gallery' })}

<section class="section" data-gallery>
  <div class="container">
    <div class="g-toolbar">
      <div class="g-filters" role="group" aria-label="분류 선택">
        <button type="button" class="g-filter is-active" data-filter="all" aria-pressed="true">전체</button>
        ${GALLERY_CATEGORIES.map((c) => `<button type="button" class="g-filter" data-filter="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}
      </div>
      <p class="g-total">총 <strong data-g-count>${GALLERY.length}</strong>건</p>
    </div>
    ${hasSample ? `<p class="notice">현재 게시된 사진 중 일부는 레이아웃 확인용 샘플 이미지이며, 실제 현장 사진으로 순차 교체될 예정입니다.</p>` : ''}
    <ul class="g-grid">${galleryCards(GALLERY)}</ul>
    <p class="g-empty" data-g-empty hidden>등록된 사진이 없습니다.</p>
  </div>
  ${lightbox(GALLERY)}
</section>`
  return layout({ title: '현장 활동 사진', path: '/gallery', body })
}

// -------------------------------------------------------------------------------------
// 고객문의 - 온라인 문의 (POST /contact 는 api/index.tsx 의 기존 로직을 그대로 사용)
// -------------------------------------------------------------------------------------
export function contactPage(): string {
  const body = `
${subHero({ image: '/images/hero-building.jpg', eyebrow: 'Contact', title: '온라인 문의', path: '/contact' })}

<section class="section">
  <div class="container contact-grid">
    <aside class="contact-aside">
      <p class="eyebrow">Contact</p>
      <h2 class="section-title">상담 문의</h2>
      <p class="muted">문의 내용을 남겨 주시면 담당자가 확인 후 연락드리겠습니다. 급한 용무는 대표전화로 연락 주십시오.</p>
      <ul class="contact-info">
        <li>${icon.phone}<div><span>대표전화</span><a href="${telHref}">${COMPANY.tel}</a></div></li>
        <li>${icon.mail}<div><span>이메일</span><a href="mailto:${COMPANY.email}">${COMPANY.email}</a></div></li>
        <li>${icon.clock}<div><span>운영시간</span><p>${esc(COMPANY.hours)}<br>${esc(COMPANY.emergency)}</p></div></li>
        <li>${icon.pin}<div><span>주소</span><p>${esc(fullAddress)}</p></div></li>
      </ul>
    </aside>

    <form class="contact-form" data-contact-form novalidate>
      <div class="field-row">
        <div class="field">
          <label for="cf-name">성함 / 회사명 <em aria-hidden="true">*</em></label>
          <input id="cf-name" name="name" type="text" autocomplete="name" placeholder="이름 또는 회사명" required>
        </div>
        <div class="field">
          <label for="cf-phone">연락처 <em aria-hidden="true">*</em></label>
          <input id="cf-phone" name="phone" type="tel" autocomplete="tel" placeholder="010-0000-0000" required>
        </div>
      </div>
      <div class="field">
        <label for="cf-service">문의 분야</label>
        <select id="cf-service" name="service">
          <option value="">선택해 주세요</option>
          ${CONTACT_SERVICE_OPTIONS.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label for="cf-message">문의 내용</label>
        <textarea id="cf-message" name="message" rows="7" placeholder="현장 위치, 규모, 기간 등 상세 내용을 적어 주시면 더 정확한 안내가 가능합니다."></textarea>
      </div>
      <div class="consent">
        <label class="check"><input type="checkbox" name="agree" required> <span>개인정보 수집·이용에 동의합니다. <em aria-hidden="true">*</em></span></label>
        <p class="consent-desc">수집 항목: 성함(회사명), 연락처, 문의 내용 · 이용 목적: 상담 및 회신 · 보유 기간: 상담 완료 후 1년</p>
      </div>
      <p class="form-msg" data-form-msg role="status" aria-live="polite"></p>
      <button type="submit" class="btn btn-primary btn-block" data-submit>문의 접수하기 ${icon.arrowRight}</button>
    </form>
  </div>
</section>`
  return layout({ title: '온라인 문의', path: '/contact', body })
}

export function notFoundPage(): string {
  const body = `
<section class="section notfound">
  <div class="container">
    <p class="eyebrow">404</p>
    <h1 class="section-title">요청하신 페이지를 찾을 수 없습니다.</h1>
    <p class="muted">주소가 변경되었거나 삭제된 페이지입니다.</p>
    <a class="btn btn-primary" href="/">홈으로 이동 ${icon.arrowRight}</a>
  </div>
</section>`
  return layout({ title: '페이지를 찾을 수 없습니다', path: '/404', body })
}
