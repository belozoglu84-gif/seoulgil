# 서울길 홈페이지

[서울길 홈페이지](https://seoulgil.com) · [English](https://seoulgil.com/en.html)

## GitHub에서 수정하기

1. 아래 표에서 바꿀 파일을 열고 연필 아이콘을 누릅니다. 글을 검색해 수정합니다. `t('국문', '영문')` 형식의 항목은 두 언어를 함께 확인합니다.
2. **Commit changes**에서 새 브랜치를 만들고 변경 내용을 저장한 뒤 **Create pull request**를 누릅니다. 여러 파일을 고칠 때는 같은 브랜치에 저장합니다.
3. Vercel 빌드가 성공하면 미리보기에서 국문과 영문, 모바일 화면을 확인합니다. 미리보기에 접근할 수 없으면 아래 방법으로 PC에서 확인할 수 있습니다.
4. 공개할 준비가 되면 **Merge pull request**를 누르고 병합을 확정합니다. Vercel이 `main`의 내용을 빌드하고 성공하면 운영 사이트에 반영합니다.
5. [최근 변경 기록](https://github.com/belozoglu84-gif/seoulgil/commits/main/)에서 Vercel 작업이 성공했는지 확인한 뒤 [국문](https://seoulgil.com)과 [영문](https://seoulgil.com/en.html)에서 바뀐 내용을 확인합니다.

초대를 받은 작업자는 먼저 본인의 GitHub 계정에서 초대를 수락하세요. GitHub에서 수정하고 병합할 때 사이트 소유자의 Vercel 로그인 정보는 필요하지 않습니다. 미리보기에는 별도의 접근 권한이 필요할 수 있습니다.

**주의**　`main`에 바로 저장해도 운영 배포가 시작됩니다. 이 저장소는 공개되어 있으므로 계정 정보, 비공개 서류, 고객 자료는 커밋과 이슈에 넣지 마세요.

## 파일 찾기

| 바꿀 내용 | 파일 |
|---|---|
| 서비스 소개, 프로그램, 견본 자료, 자주 묻는 질문 | [src/data.html](src/data.html) |
| 첫 화면, 메뉴, 구역 순서, 하단 연락처 | [src/page.html](src/page.html) |
| 글꼴, 색상, 간격과 반응형 배치 | [src/css](src/css) |
| 클릭과 스크롤 동작 | [site/main.js](site/main.js) |
| 이미지, 영상, 글꼴 파일 | [site/assets](site/assets) |
| 소개서 | [국문 PDF](site/SEOULGIL-ko.pdf) · [영문 PDF](site/SEOULGIL-en.pdf) |
| 출처 목록과 생성 방식 | [build.py](build.py) |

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
