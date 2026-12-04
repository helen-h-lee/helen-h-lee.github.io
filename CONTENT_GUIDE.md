# 콘텐츠 수정 안내

사이트 내용은 `data/` 폴더의 JSON 파일에 있고, **Pages CMS** 웹 화면에서 코드 없이 추가·수정·삭제합니다.
저장하면 GitHub `main` 브랜치에 바로 커밋되고, 1~2분 뒤 사이트(GitHub Pages)에 반영됩니다.

## 처음 한 번만: Pages CMS 연결

1. https://app.pagescms.org 에 접속해 **Sign in with GitHub**로 로그인합니다.
2. GitHub App 설치 화면이 나오면 `helen-h-lee` 계정에 설치합니다. 저장소는 **Only select repositories → helen-h-lee.github.io** 하나만 고르면 됩니다.
3. 목록에서 `helen-h-lee.github.io`를 엽니다. 브랜치는 `main`을 씁니다.
4. 왼쪽 메뉴에 프로필, 활동, 자격 · 수상 · 어학 · 교육, LAB 글, 증빙 PDF, 사진이 보이면 끝입니다.

## 메뉴별로 고치는 곳

| Pages CMS 메뉴 | 파일 | 사이트에서 보이는 곳 |
| --- | --- | --- |
| 프로필 | `data/profile.json` | 홈 [소개]·[활동 분야], 프로필 페이지, 메일 주소 |
| 활동 | `data/activities.json` | 활동 페이지 (위에 있는 항목이 목록 맨 위) |
| 자격 · 수상 · 어학 · 교육 | `data/credentials.json` | 자격·수상 페이지, 홈 [자격·어학] |
| LAB 글 | `data/lab-posts.json` | LAB 페이지 (라이트업·공부 노트) |
| 증빙 PDF | `assets/certificates/` | 자격증 카드의 PDF 링크 |
| 사진 | `assets/images/` | 활동 상세의 사진 |

- 모든 글자 항목은 **한국어 / English** 두 칸입니다. English를 비워 두면 영어 화면에도 한국어가 보입니다.
- 활동의 태그·링크·사진은 선택입니다. 넣은 활동에만 상세 화면에 나타납니다.
- 자격증 만료일이 지나면 자동으로 "지난 자격"으로 옮겨집니다. 만료일이 없으면 비워 둡니다.
- 교육 이수를 하나 이상 넣으면 "교육 이수 내역 추가 예정" 자리 대신 카드가 보입니다.
- LAB 글의 **비공개(초안)** 를 체크하면 사이트에는 안 보입니다. 단, 저장소가 공개이므로 GitHub에서는 누구나 볼 수 있습니다.
- 목록 순서는 항목을 끌어서 바꿉니다.

## 꼭 지킬 것

- 저장소가 **공개**입니다. 여기 넣는 모든 글·PDF·사진은 누구나 볼 수 있으니 전화번호, 주소, 주민번호, 수험번호 등은 넣지 마세요. 증빙 PDF는 개인정보를 가린 공개용만 올립니다.
- 본문은 일반 텍스트로 표시됩니다. HTML 태그를 넣어도 실행되지 않고 글자로 보입니다.

## 코드 쪽 파일 (평소엔 손대지 않아도 됨)

- `.pages.yml`: Pages CMS 메뉴와 입력 칸 설정
- `data-loader.js`: `data/*.json`을 읽어 화면에 넘기고 `app.js`, `home.js`를 불러옵니다.
- `content.js`: 메뉴 이름, 404 안내 같은 화면 고정 문구
- `app.js`, `home.js`, `style.css`: 화면 표시와 디자인
- `lab/posts-loader.js`: `data/lab-posts.json`을 읽어 LAB 화면에 넘깁니다.

배포할 때 `work`, 기획 문서, 원본 PDF 등은 저장소에 올리지 않습니다.
