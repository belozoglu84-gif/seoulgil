# 서울길 홈페이지

[서울길 홈페이지](https://seoulgil.com) · [English](https://seoulgil.com/en.html)

## GitHub에서 수정하기

1. 처음에는 본인의 GitHub 계정으로 [저장소 초대](https://github.com/belozoglu84-gif/seoulgil/invitations)를 수락합니다. [수정용 브랜치 열기](https://github.com/belozoglu84-gif/seoulgil/tree/preview)를 누르고 왼쪽 위 브랜치 이름이 **preview**인지 확인합니다.
2. [소개 및 프로그램 문구](https://github.com/belozoglu84-gif/seoulgil/blob/preview/src/data.html)나 [첫 화면과 하단 연락처](https://github.com/belozoglu84-gif/seoulgil/blob/preview/src/page.html)를 열고 연필 아이콘을 누릅니다. `t('국문', '영문')` 형식의 항목은 두 언어를 함께 확인합니다. **Commit changes**에서 `preview`에 저장합니다.
3. [수정 내역](https://github.com/belozoglu84-gif/seoulgil/commits/preview/)에서 최신 커밋의 Vercel 빌드가 성공하면 전달받은 미리보기 링크를 새로고침합니다. PC와 모바일에서 국문과 영문을 확인합니다. 수정이 더 필요하면 2번을 반복합니다.
4. [공개할 변경 사항 비교](https://github.com/belozoglu84-gif/seoulgil/compare/main...preview?expand=1)를 열어 **base: main**, **compare: preview**를 확인합니다. 변경 내용이 맞으면 **Create pull request**를 누르고, 검사 완료 후 **Merge pull request**와 **Confirm merge**를 차례로 누릅니다. 다음 수정에도 쓸 수 있게 `preview` 브랜치를 유지합니다.
5. [최근 변경 기록](https://github.com/belozoglu84-gif/seoulgil/commits/main/)에서 Vercel 작업이 성공했는지 확인한 뒤 [국문](https://seoulgil.com)과 [영문](https://seoulgil.com/en.html)에서 바뀐 내용을 확인합니다.

GitHub에서 수정하고 병합할 때 사이트 소유자의 Vercel 로그인 정보는 필요하지 않습니다. 미리보기 공유 링크는 공개된 이슈나 코드에 넣지 마세요. 미리보기 접근이 어려우면 아래 방법으로 PC에서 확인할 수 있습니다.

**주의**　`main`에 바로 저장해도 운영 배포가 시작됩니다. 이 저장소는 공개되어 있으므로 계정 정보, 비공개 서류, 고객 자료는 커밋과 이슈에 넣지 마세요.

## 수정할 파일 찾기

아래 링크는 모두 `preview` 브랜치로 열립니다. 다른 사람이 같은 브랜치에서 작업했다면 공개 전에 함께 반영될 변경 사항을 확인하세요.

| 바꿀 내용 | 파일 |
|---|---|
| 서비스 소개, 프로그램, 견본 자료, 자주 묻는 질문 | [src/data.html](https://github.com/belozoglu84-gif/seoulgil/blob/preview/src/data.html) |
| 첫 화면, 메뉴, 구역 순서, 하단 연락처 | [src/page.html](https://github.com/belozoglu84-gif/seoulgil/blob/preview/src/page.html) |
| 글꼴, 색상, 간격과 반응형 배치 | [src/css](https://github.com/belozoglu84-gif/seoulgil/tree/preview/src/css) |
| 클릭과 스크롤 동작 | [site/main.js](https://github.com/belozoglu84-gif/seoulgil/blob/preview/site/main.js) |
| 이미지, 영상, 글꼴 파일 | [site/assets](https://github.com/belozoglu84-gif/seoulgil/tree/preview/site/assets) |
| 소개서 | [국문 PDF](https://github.com/belozoglu84-gif/seoulgil/blob/preview/site/SEOULGIL-ko.pdf) · [영문 PDF](https://github.com/belozoglu84-gif/seoulgil/blob/preview/site/SEOULGIL-en.pdf) |
| 출처 목록과 생성 방식 | [build.py](https://github.com/belozoglu84-gif/seoulgil/blob/preview/build.py) |

`index.html`, `en.html`, `credits.html`, `styles.css`와 `assets/mark.svg`는 빌드할 때 만들어집니다. 해당 파일을 바꾸려면 표에 있는 원본을 수정하세요. 사진과 영상을 교체할 때는 사용 범위와 출처를 확인하세요.

## PC에서 미리보기

Python 3.11 이상이 설치된 환경에서 이 저장소를 내려받아 최상위 폴더에서 실행합니다.

```sh
python -m pip install -r requirements.txt
python build.py
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

[국문 미리보기](http://127.0.0.1:8000/)와 [영문 미리보기](http://127.0.0.1:8000/en.html)를 엽니다. 문구나 스타일을 수정할 때는 다른 터미널에서 `python build.py`를 다시 실행한 뒤 새로고침합니다. 서버는 Ctrl+C로 종료합니다.

## 공개 후 문제가 생기면

병합한 Pull Request에서 **Revert**를 눌러 되돌리기용 Pull Request를 만들고 변경 사항을 확인한 뒤 병합합니다. 이전 상태로 자동 배포됩니다. 빌드 자체가 실패하면 기존 운영본이 유지되므로 실패한 빌드의 로그를 먼저 확인하세요.
