# Vesper · Louis, le gardien

[**수영장 둘러보기**](https://hwanoong-cloud.github.io/vesper-louis/) · [**루이 만나기**](https://hwanoong-cloud.github.io/vesper-louis/?npc=louis) · [오프라인 HTML 다운로드](https://github.com/Hwanoong-cloud/vesper-louis/raw/refs/heads/main/docs/index.html)

프랑스의 가상 실내 수영장과 극장을 1인칭으로 탐험하는 Three.js 작품입니다. 17개 공간을 19개 시점에서 둘러볼 수 있습니다. 벽과 수조는 코드로 모델링했고, 벽화와 표지는 Canvas로 그렸습니다. Thomas Ricouard의 Afterlight에서 영감을 받아 독립적으로 제작했습니다.

**Explore**를 누르고 마우스로 둘러보세요. WASD로 걷고 E로 인물에게 말을 걸 수 있습니다. 루이 앞에서 시작하면 그가 손을 들어 인사합니다. 대사를 넘기거나 대화를 마칠 때도 E를 누르세요.

## 로컬 실행

Node.js 22와 npm을 사용합니다. 브라우저에서 하드웨어 가속과 WebGL 2 부동소수점 렌더 타깃을 지원해야 합니다.

```sh
npm ci
npm run dev
```

- 개발 서버에서 [첫 화면](http://127.0.0.1:5186/), [루이](http://127.0.0.1:5186/?npc=louis), [19개 시작 시점](http://127.0.0.1:5186/tests/gallery.html)을 확인할 수 있습니다.
- `npm test`로 동선과 충돌, 사다리, NPC 대화와 보행을 검사합니다.
- `npm run package`로 웹 배포용 `dist/`와 단일 HTML인 `release/Vesper.html`, GitHub Pages용 `docs/index.html`을 생성합니다. `npm run preview`로 [배포본](http://127.0.0.1:4186/)을 실행합니다.
- 별도 설치 없이 사용하려면 위 HTML 파일을 저장하고 Chrome 또는 Edge에서 엽니다. 모델과 조명 데이터가 모두 들어 있습니다.

## 등장인물

본관에서는 주황색 작업복을 입은 시설 관리인 루이와 얕은 물을 걷는 사진가 미나를 만날 수 있다. 영화관과 영사실 등에는 안내원 레옹이 있다. 세 사람은 17개 공간에 역할별로 다시 등장한다. 관리인 [루이](LOUIS.md)는 MakeHuman 기반의 리깅한 전신 모델을 쓰고, 미나와 레옹은 코드로 모델링했다. 대사는 한국어 자막으로 제공한다.

Explore를 누른 직후 오른쪽 관리인을 향해 E를 누르면 대화가 시작된다. 다음 대사와 종료도 E로 진행한다. 멀어지거나 돌아서면 대화가 끝난다. 사다리 옆에서는 사다리 타기가 우선이다. Esc 메뉴에서 People · NPC를 끄면 인물과 해당 그림자, 발소리, 충돌이 사라진다.

## 관람

첫 화면의 Vesper 아래 장소 이름을 눌러 시작점을 바꾼다. Explore를 누르면 이동할 수 있다. 본관은 W를 누르고 계단을 내려간 뒤 왼쪽을 보면 물에 비친 창문이 보인다. 벽에 시선을 고정하고 G를 눌러 햇빛이 닿지 않는 부분의 색을 비교해 보자. 중앙 통로 끝까지 걸으면 다음 공간으로 넘어간다. 진행 방향 반대쪽 문은 이전 공간으로 연결된다.

| 입력 | 동작 |
|---|---|
| WASD, Shift, C | 걷기, 빠른 걸음, 몸 낮추기 |
| 마우스, 드래그, 방향키 | 시선 이동. 마우스 고정이 허용되지 않은 환경에서는 드래그 사용 |
| E | 인물과 대화, 사다리 옆에서 물에 들어가거나 나오기 |
| F, G, Shift + F | 손전등, 간접광 비교, 전체 화면 |
| Esc, 우측 설정 버튼 | 일시정지와 재개, 촬영 설정 |
| Save still | 조작 UI를 제외한 현재 해상도 JPEG 만들기. 자동 저장이 차단되면 미리보기 옆 다운로드 링크 사용 |
| Start over | 선택한 시작 지점으로 복귀 |
| 터치 기기 | 왼쪽 조이스틱, 화면 드래그, 오른쪽 손전등과 사다리 버튼 |

`?view=6`은 유리 장식 목욕탕, `?view=15`는 야간 수영장, `?view=18`은 수면 가까이에서 시작한다. 저사양 장치에서는 Quality를 Smooth나 Performance로 바꾼다. 일반 화면에서도 내부 계산은 16비트 부동소수점으로 처리한다. HDR 출력은 지원되는 디스플레이와 WebGPU가 필요하다. JPEG는 SDR로 기록한다.

## 제작 자료와 기술 선택

Thomas Ricouard는 [X의 발표 글](https://x.com/Dimillian/status/2131676819099361417)과 [직접 작성한 기술 해설](https://developers.openai.com/blog/building-afterlight-with-astra)에서 과정을 설명했다. X 본문의 접근이 제한된 경우 [스레드의 공개 기록](https://nitter.cf/Dimillian/status/2131676819099361417)도 참고할 수 있다. [OpenAI 쇼케이스](https://developers.openai.com/showcase/afterlight)에는 제작 단계와 프롬프트 예시가 실려 있다.

원작자는 GPT-6.3 Astra로 만든 장면에서 고정된 태양의 다중 반사광을 C++로 계산했다. 카메라 이동에 반응하는 반사와 손전등은 브라우저에서 계산했다. 원작의 주 수영장 계산 기준인 표본 768개와 최대 5회 반사를 이번 본관 조명 계산의 기준으로 삼았다. 수치만 같으며 두 장면의 기하 구조와 광원, 지도 해상도는 다르다.

| 파일 | 이번 구현에서 재사용할 수 있는 내용 |
|---|---|
| src/people.js, characters.js, louis.js | 순찰 경로, 대화와 시선 추적, 관절별 메시와 두 관절 역운동학 보행 |
| src/plan.js, mesh.js, dress.js | 공간 치수와 시점, 건축 구조, 형상 병합, 소품 배치 |
| bake/light.cpp, bake/run.mjs | 삼각형 BVH, 코사인 가중 경로 추적, CPU 병렬 처리와 조명 저장 |
| src/art.js, surface.glsl | 생성형 노이즈, 유약과 줄눈, 마모와 녹, 스테인드글라스 투과색 |
| src/engine.js, compose.glsl | 태양 시점 깊이 지도, 수면과 바닥의 거울 카메라, 깊이 기반 물 표현, 물결, 저해상도 빛 산란 |
| src/lens.glsl, hdr.js | 광량 보정, 렌즈 왜곡, 색수차, 선명도, 필름 입자, [WebGPU 확장 출력](https://developer.chrome.com/blog/new-in-webgpu-129) |
| src/projection.glsl, dust.js | 스크린에 투사하는 산과 물 영상, 오락기 그래픽, 부유 먼지 |
| src/walk.js, sound.js | 충돌 처리 후의 이동량으로 걸음과 시점 흔들림 동기화, Web Audio 합성과 잔향 |

## 조명 재계산

현재 배포 파일은 계산이 끝난 `public/gi.bin`을 포함한다. 일반 실행에는 컴파일러가 필요 없다. 본관의 벽, 창문, 수조 또는 해 방향을 변경한 경우에는 이 폴더에서 다음을 실행한다.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File bake/compile.ps1
node bake/run.mjs 768
npm.cmd test
npm.cmd run package
```

컴파일 스크립트는 Windows x64용 Zig를 이 실험의 .compiler 폴더에 설치한다. 완성된 실행 파일은 .bake에 들어간다. 빠른 확인에는 64개 경로를 쓸 수 있다. 실행할 때마다 gi.bin을 교체하므로 배포 전에는 768로 다시 계산한다. 본관의 구조만 추출한 63,198개 삼각형을 사용했다. 20 × 14 × 32 조명 격자와 64 × 96 × 6 표면 지도에 RGB를 제곱근 인코딩으로 기록했다. 이 PC의 8개 작업 프로세스에서 768개 경로로 계산한 시간은 약 335초였다.

## 범위와 확인할 점

- 본관 이외의 공간은 본관의 격자 조명을 근사값으로 사용한다. 각 공간의 직접광과 그림자는 해당 공간의 기하 구조로 계산한다. 작은 파편과 움직이는 소품은 경로 추적에서 제외했다.
- 손전등의 간접광은 중앙 광선이 맞은 표면의 위치와 색을 이용한다. 원작자가 설명한 여러 표면을 동시에 샘플링하는 방식보다 단순하다. 물은 화면상의 굴절과 거울 시점, 파동 함수를 조합한다.
- 공통 건축 골조를 변형해 공간을 구성했다. 문 사이에서 다음 공간으로 전환하며 인접 구역 전체를 동시에 그리지 않는다. 모든 소품이 물리 충돌을 갖지는 않는다.
- 녹음과 외부 이미지 없이 실행된다. 실제 HDR 표시와 터치 장치의 성능은 기기별로 확인해야 한다.
- Three.js r185를 MIT 라이선스로 사용한다. 단일 HTML에 라이선스를 포함했고 [라이선스 사본](THREE-LICENSE.txt)도 제공한다. 모델 자산 출처는 [루이 제작 기록](LOUIS.md)에 있다.
