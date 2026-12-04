# 이하람 포트폴리오

`index.html`을 브라우저에서 열면 바로 확인할 수 있습니다. 별도 설치나 빌드는 필요 없습니다.

사이트는 두 공간으로 나뉩니다.

- **포트폴리오** (`index.html`): 홈, 활동, 자격·수상, 프로필과 한국어·영어 전환
- **LAB** (`lab/index.html`): 워게임 라이트업과 공부 노트. 포트폴리오 메뉴에는 없고, 연락처 옆 `LAB` 링크로만 들어갑니다.

## 파일 구조

```
index.html      포트폴리오 화면 뼈대
app.js          포트폴리오 화면 표시, 메뉴 이동, 언어 선택
content.js      포트폴리오 내용 (프로필, 활동, 자격·수상, 어학)
home.js         첫 화면 소개 칼럼과 기록 수
particles.js    배경 글자 파티클·커서 반응 (three.js CDN 사용, 글자는 canvas의 data-word로 변경: 홈 HELEN, LAB은 LAB)
style.css       공통 색상·글꼴·배치
assets/         증빙 PDF, 프로필 사진
lab/
  index.html    LAB 화면 뼈대
  lab-page.js   LAB 언어 선택
  lab.js        LAB 목록·검색·편집기
  lab.css       LAB 전용 스타일 (공통 스타일은 ../style.css)
  posts.js      LAB에 공개할 글
```

## LAB 글쓰기

`lab/index.html`을 내 컴퓨터에서 파일로 열면 편집기를 쓸 수 있습니다. 글 종류는 **라이트업**과 **공부 노트** 두 가지이며, 라이트업만 플랫폼이 필수입니다. 쓴 글은 현재 브라우저에 저장되고, Markdown으로 내려받거나 가져올 수 있습니다. 라이트업에는 문제 링크를 넣을 수 있고, 작성 중인 내용은 자동으로 임시저장되어 `임시저장 이어쓰기` 버튼으로 다시 열 수 있습니다.

인터넷(HTTP/HTTPS)으로 접속한 LAB은 읽기 전용이며 `lab/posts.js`의 `publishedPosts`만 보여줍니다. 브라우저에 저장한 글은 자동으로 공개되지 않습니다.
