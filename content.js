// 화면 고정 문구(메뉴 이름, 404 안내 등)만 둡니다.
// 프로필·활동·자격·수상·어학·교육 내용은 data/*.json에 있으며 Pages CMS(app.pagescms.org)에서 수정합니다.
// data-loader.js가 JSON을 읽어 아래 portfolioContent에 이름·소개·활동 목록 등을 채웁니다.
const portfolioContent = {
  ko: {
    nav: ['홈', '활동', '자격증', '프로필'],
    activities: '활동 · 프로젝트 · 대외활동',
    credentials: '자격증 · 수상 · 교육 이수',
    profile: '간단한 소개와 공개 프로필',
    notFound: '페이지를 찾을 수 없습니다',
    notFoundDescription: '주소를 확인하거나 홈으로 돌아가 주세요.',
    backHome: '홈으로 돌아가기',
  },
  en: {
    nav: ['Home', 'Activities', 'Credentials', 'Profile'],
    activities: 'Activities · Projects · Engagement',
    credentials: 'Certifications · Awards · Education',
    profile: 'A brief introduction and public profile',
    notFound: 'Page not found',
    notFoundDescription: 'Please check the address or return to the home page.',
    backHome: 'Back to home',
  },
};
