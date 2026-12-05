# 이하람 포트폴리오

별도 설치나 빌드 없이 GitHub Pages로 배포되는 정적 사이트입니다. 내 컴퓨터에서 볼 때는 아래 "내 컴퓨터에서 미리 보기"를 참고하세요.

사이트는 두 공간으로 나뉩니다.

- **포트폴리오** (`index.html`): 홈, 활동, 자격·수상, 프로필과 한국어·영어 전환
- **LAB** (`lab/index.html`): 워게임 라이트업과 공부 노트. 포트폴리오 메뉴에는 없고, 연락처 옆 `LAB` 링크로만 들어갑니다.

## 내용 수정

내용은 `data/*.json`에 있고 Pages CMS(https://app.pagescms.org)에서 웹으로 편집합니다. 자세한 방법은 [CONTENT_GUIDE.md](CONTENT_GUIDE.md)를 보세요.

## 파일 구조

```
.pages.yml        Pages CMS 메뉴·입력 칸 설정
data/
  profile.json    프로필, 홈 소개·활동 분야
  activities.json 활동 목록
  credentials.json 자격증, 수상, 어학, 교육 이수
  lab-posts.json  LAB 공개 글
index.html        포트폴리오 화면 뼈대
data-loader.js    data/*.json을 읽은 뒤 app.js·home.js를 불러옴
content.js        화면 고정 문구 (메뉴, 404 안내)
app.js            포트폴리오 화면 표시, 메뉴 이동, 언어 선택
home.js           첫 화면 소개 칼럼과 기록 수
particles.js      배경 글자 파티클·커서 반응 (three.js CDN 사용)
theme.js          다크/라이트 모드 전환 (선택 저장, 첫 방문은 시스템 설정)
style.css         공통 색상(다크/라이트 변수)·글꼴·배치
assets/           증빙 PDF(certificates), 활동 사진(images), 프로필 사진
lab/
  index.html      LAB 화면 뼈대
  posts-loader.js data/lab-posts.json을 읽은 뒤 lab.js·lab-page.js를 불러옴
  lab-page.js     LAB 언어 선택
  lab.js          LAB 목록·검색 (내 컴퓨터에서 파일로 열면 로컬 편집기)
  lab.css         LAB 전용 스타일
```

## 내 컴퓨터에서 미리 보기

내용을 JSON에서 읽기 때문에 `index.html`을 더블클릭(file://)하면 내용이 보이지 않습니다. 폴더에서 아래 명령을 실행한 뒤 http://localhost:8000 을 여세요.

```
python3 -m http.server 8000
```

## LAB 글쓰기

공개할 LAB 글은 Pages CMS의 **LAB 글** 메뉴에서 씁니다. 본문은 Markdown이고, '비공개(초안)'를 체크하면 사이트에 보이지 않습니다.

`lab/index.html`을 파일로 열면 예전 로컬 편집기(브라우저 저장)가 그대로 열립니다. 여기서 쓴 글은 공개되지 않으며, 공개하려면 내용을 Pages CMS의 LAB 글로 옮겨야 합니다.
