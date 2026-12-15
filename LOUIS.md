# Louis · Belrive

[루이 앞에서 시작](https://hwanoong-cloud.github.io/vesper-louis/?npc=louis) · [개발 서버의 6개 구도](http://127.0.0.1:5186/tests/louis.html)

배포본은 Vesper.html 한 파일이다. 브라우저에서 열고 Explore를 누른 뒤 E로 대화한다. 뒤로 물러나면 잠시 후 순찰한다. 일반 시작 지점은 그대로다.

## 구성

- public/Louis.glb에 신체, 머리카락, 눈, 눈썹, 작업복, 신발을 하나의 52개 뼈대에 바인딩했다. 네 가지 표정은 Blink, Smile, Speech, Brow다.
- src/louis.js에서 모자, 안경, 시계를 뼈에 연결한다. 순찰 거리로 보폭을 계산하며, 손 인사와 표정은 실시간으로 생성한다. Mixamo 호환 골격을 쓰며 별도 모션 파일은 없다. 입은 대사 시간에 맞춰 움직인다. 녹음 음성이나 음소 인식은 없다.
- src/engine.js의 정점 변형은 화면, 반사, 그림자에 공통으로 적용된다. 주황 작업복, 반사띠, 명찰, 수염과 눈 표현은 src/surface.glsl에 있다. GLB나 Blender 파일만 열면 원래 의상 색상과 기본 자세로 보인다.
- 미나와 레옹은 기존 모델과 애니메이션을 유지한다. npm test가 루이의 실제 골격을 읽어 손 동작과 접지, 대화와 순찰을 검사한다.

## 출처 및 재생성

[MakeHuman Community의 CC0 시스템 자료](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html)에서 middleage_caucasian_male, high-poly, brown, short01, eyebrow001, male_worksuit01, shoes02를 사용했다. 원본 묶음의 SHA-256은 b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107이다. [MPFB2 데이터](https://github.com/makehumancommunity/mpfb2/tree/0bf1118c5918b60c6f86c7ad7f05fa3cf1012613/src/mpfb/data)에서 기본 메시, 체형과 표정 변형, mixamo 골격 및 가중치를 가져왔다. Tripo와 외부 모션 API는 사용하지 않는다.

일반 실행에는 Blender나 모델 다운로드가 필요 없다. 모델을 재생성하려면 프로젝트 디렉터리에서 Python 3.12와 Blender 4.5.5를 사용한다. 아래 예시는 Windows PowerShell에서 blender가 PATH에 있는 경우다.

```powershell
py -3.12 -B bake/fetch_louis.py
blender -b --factory-startup --python-exit-code 1 --python bake/louis.py
npm.cmd test
npm.cmd run package
```

Blender 작업 사본은 .bake/louis/Louis.blend에 생성된다. 소스 묶음에는 완성된 GLB와 재생성 스크립트를 포함한다.
