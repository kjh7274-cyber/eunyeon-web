// =====================================================================================
// 은연 홈페이지 콘텐츠 데이터
// - 회사 정보, 메뉴, 사업분야 문구는 이 파일에서 수정하면 전체 페이지에 반영됩니다.
// - 갤러리 사진은 ./gallery.ts 에서 관리합니다.
// =====================================================================================

// 공식 도메인 (canonical, og:url, sitemap.xml, robots.txt 에 사용). 끝에 / 를 붙이지 않습니다.
export const SITE_URL = 'https://www.eunyeon26.co.kr'

export const COMPANY = {
  name: '주식회사 은연',
  nameEn: 'EUNYEON Co., Ltd.',
  ceo: '원유연',
  tel: '070-8983-5924',
  email: 'eunyeon26@naver.com',
  address: '경기도 하남시 초이로44번길 43',
  addressDetail: '2층 (초이동)',
  hours: '평일 09:00 – 18:00',
  emergency: '긴급 상황 24시간 대응',
}

export type NavItem = { label: string; href: string; children: { label: string; href: string }[] }

export const NAV: NavItem[] = [
  {
    label: '회사소개',
    href: '/about',
    children: [
      { label: '인사말 및 회사현황', href: '/about' },
      { label: '오시는 길', href: '/about/location' },
    ],
  },
  {
    label: '사업분야',
    href: '/business/escort',
    children: [
      { label: '경호', href: '/business/escort' },
      { label: '경비·보안', href: '/business/security' },
      { label: '미화·위생 관리', href: '/business/cleaning' },
      { label: '혼잡교통유도', href: '/business/traffic' },
    ],
  },
  {
    label: '갤러리',
    href: '/gallery',
    children: [{ label: '현장 활동 사진', href: '/gallery' }],
  },
  {
    label: '고객문의',
    href: '/contact',
    children: [{ label: '온라인 문의', href: '/contact' }],
  },
]

// 문의 폼의 "서비스 종류" 선택지 (contacts.service 컬럼에 그대로 저장됩니다)
export const CONTACT_SERVICE_OPTIONS = ['경호', '경비·보안', '미화·위생', '기타(혼잡교통유도)']

export type Service = {
  slug: string
  title: string
  titleEn: string
  image: string
  summary: string
  headline: string
  intro: string[]
  features: { title: string; desc: string }[]
  fields: string[]
}

export const SERVICES: Service[] = [
  {
    slug: 'escort',
    title: '경호',
    titleEn: 'Executive Protection',
    image: '/images/biz-escort.jpg',
    summary: '드러나지 않는 근접 경호로 의뢰인의 일정과 신변을 보호합니다.',
    headline: '드러나지 않게, 가장 가까이에서',
    intro: [
      '경호의 목적은 위협을 과시하듯 막아내는 것이 아니라, 위협이 발생하지 않는 환경을 만드는 데 있습니다.',
      '은연의 경호 인력은 사전 동선 분석과 위험 요소 점검을 바탕으로, 의뢰인의 일정과 품위를 해치지 않는 범위에서 조용하고 정확하게 움직입니다.',
    ],
    features: [
      { title: '근접 경호', desc: '의뢰인의 이동과 일정 전반에 걸쳐 근접 거리에서 신변을 보호합니다.' },
      { title: '행사·의전 경호', desc: '기업 행사, 시상식, 예식 등 공식 일정의 동선과 출입을 관리합니다.' },
      { title: '이동 경호', desc: '차량 이동 경로를 사전에 점검하고 승하차 구간의 안전을 확보합니다.' },
      { title: '위기 상황 대응', desc: '돌발 상황 발생 시 정해진 절차에 따라 즉시 대응하고 보고합니다.' },
    ],
    fields: ['기업 임원', '공인·주요 인사', '기업·공식 행사', '예식·의전'],
  },
  {
    slug: 'security',
    title: '경비·보안',
    titleEn: 'Facilities Security',
    image: '/images/biz-security-building.jpg',
    summary: '출입 통제와 순찰, 관제로 시설과 자산을 빈틈없이 지킵니다.',
    headline: '시설의 안전을 상시 관리합니다',
    intro: [
      '공공기관, 기업 사옥, 상업시설, 공동주택 등 시설의 특성과 출입 환경을 먼저 분석한 뒤 근무 형태와 배치 인원을 설계합니다.',
      '정기 순찰과 출입 관리 기록을 체계적으로 남기고, 이상 상황 발생 시 고객사 담당자에게 즉시 보고하는 체계를 운영합니다.',
    ],
    features: [
      { title: '출입 통제', desc: '방문객·차량 출입을 확인하고 기록하여 무단 출입을 차단합니다.' },
      { title: '순찰 및 질서 유지', desc: '정해진 경로와 시간에 따라 시설 내·외부를 순찰합니다.' },
      { title: '도난·화재 예방', desc: '취약 구역을 점검하고 화재·도난 위험 요소를 사전에 발견합니다.' },
      { title: 'CCTV 관제', desc: '영상 설비를 상시 모니터링하고 이상 징후에 신속히 대응합니다.' },
    ],
    fields: ['기업 사옥', '공공기관', '상업·물류시설', '공동주택'],
  },
  {
    slug: 'cleaning',
    title: '미화·위생 관리',
    titleEn: 'Cleaning & Hygiene',
    image: '/images/biz-cleaning-lobby.jpg',
    summary: '교육받은 미화 인력과 전문 장비로 쾌적한 환경을 유지합니다.',
    headline: '깨끗한 공간이 신뢰를 만듭니다',
    intro: [
      '건물의 용도와 이용 인원에 맞춰 일상 청소와 정기 청소 일정을 수립하고, 구역별 담당자를 지정해 관리합니다.',
      '전문 교육을 이수한 미화 인력이 업무용 장비를 사용해 건물 내·외부를 청결하게 유지하며, 소독·방역까지 함께 관리합니다.',
    ],
    features: [
      { title: '일상 미화', desc: '사무 공간, 로비, 화장실 등 공용 공간을 매일 청결하게 관리합니다.' },
      { title: '정기 청소', desc: '바닥 왁스, 카펫 세척, 유리창 청소 등 주기별 작업을 진행합니다.' },
      { title: '소독·방역', desc: '공용 공간과 접촉이 잦은 시설물을 주기적으로 소독합니다.' },
      { title: '특수 청소', desc: '입주·준공 청소 등 별도 작업이 필요한 현장을 지원합니다.' },
    ],
    fields: ['오피스 빌딩', '상업시설', '공동주택', '공공시설'],
  },
  {
    slug: 'traffic',
    title: '혼잡교통유도',
    titleEn: 'Traffic Control',
    image: '/images/biz-traffic.jpg',
    summary: '행사장·공사현장·주차장의 차량 흐름과 보행자 안전을 관리합니다.',
    headline: '복잡한 현장을 질서 있게',
    intro: [
      '대규모 행사장, 공사 현장, 혼잡한 주차장에서 차량과 보행자의 동선을 분리하고 원활한 흐름을 유지합니다.',
      '현장 여건에 맞는 배치 계획을 사전에 수립하여 혼잡을 최소화하고 안전사고를 예방합니다.',
    ],
    features: [
      { title: '주차장 차량 유도', desc: '입·출차 동선을 안내하여 대기 시간과 정체를 줄입니다.' },
      { title: '행사장 교통 통제', desc: '행사 전후 집중되는 차량과 인파를 단계적으로 통제합니다.' },
      { title: '보행자 안전 관리', desc: '차량 동선과 보행 동선을 분리해 안전을 확보합니다.' },
      { title: '긴급 차량 동선 확보', desc: '비상 상황에 대비한 긴급 차량 진입로를 상시 확보합니다.' },
    ],
    fields: ['행사·축제', '공사 현장', '대형 주차장', '상업시설'],
  },
]

export const STRENGTHS = [
  { no: '01', title: '법령에 따른 운영', desc: '관련 법령에 따른 인허가와 자격 요건을 갖추고 업무를 수행합니다.' },
  { no: '02', title: '교육된 전문 인력', desc: '선별된 인력을 체계적인 직무 교육을 거쳐 현장에 배치합니다.' },
  { no: '03', title: '24시간 대응 체계', desc: '긴급 상황 발생 시 시간에 관계없이 신속하게 대응합니다.' },
  { no: '04', title: '현장 맞춤 설계', desc: '현장 조사를 바탕으로 고객사에 맞는 운영 방안을 제안합니다.' },
]

export const PROCESS = [
  { no: '01', title: '상담 접수', desc: '요청 사항과 현장 환경을 확인합니다.' },
  { no: '02', title: '현장 조사', desc: '담당자가 직접 방문해 현장을 분석합니다.' },
  { no: '03', title: '운영 방안 제안', desc: '인력 배치와 운영 계획을 제안합니다.' },
  { no: '04', title: '운영 및 품질 관리', desc: '운영 후에도 정기적으로 품질을 점검합니다.' },
]

export const HERO_SLIDES = [
  {
    image: '/images/hero-building.jpg',
    eyebrow: 'EUNYEON SECURITY & FACILITIES',
    title: '드러나지 않게,<br>가장 가까이에서 지킵니다.',
    desc: '경호·경비·미화까지, 건물과 사람의 안전을 책임지는 종합 관리 파트너',
  },
  {
    image: '/images/hero-escort-suit.jpg',
    eyebrow: '경호',
    title: '필요한 순간,<br>가장 먼저 반응합니다.',
    desc: '사전 분석과 절제된 대응으로 의뢰인의 일정과 신변을 보호합니다.',
  },
  {
    image: '/images/hero-security-office.jpg',
    eyebrow: '경비·보안',
    title: '빈틈없는 관리로<br>시설의 안전을 지킵니다.',
    desc: '출입 통제, 순찰, CCTV 관제를 하나의 체계로 운영합니다.',
  },
  {
    image: '/images/hero-glass.jpg',
    eyebrow: '미화·위생 관리',
    title: '쾌적한 공간이<br>건물의 가치를 높입니다.',
    desc: '체계적인 미화·방역 관리로 일상의 환경을 유지합니다.',
  },
]
