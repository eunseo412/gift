# Tomato Tendril Diary

https://github.com/eunseo412/gift
https://papuri-gift.vercel.app/
다른 팀원이 러버블을 이용해 웹사이트를 구현한거야. 수정을 하고 싶어
- 성장탭을> 다이어리로 따로 빼기  (여기서 실제 스마트팜 사진과 배지컬렉션 확인 가능. 수첩 같은 기능)
- 다이어리에서 확인 가능한 것: 실외온도/실내온도/습도/조도(내가 주는 데이터와 실시간 연동되도록),  최근활동, 배지(귀여운 스티커처럼 바꾸자)/도전과제  등

- 리워드 탭 빼기
- 내 농장 라이브 이미지> 온실 전체말고 토마토 나무 줄기 확대해서 하나만.  그래서 가지치기 수확하기 등등 인터랙트 할 수 있게
- 원격제어패널: 물주기, 비료 주기, 정지·전정
- 정지·전정> 적엽, 곁순제거, 적심, 적과(4개 중에 고르기)
- 매뉴얼 탭 추가
-친구추가 기능 (친구 다이어리 방문 가능하도록)

- 수확까지 남은 날짜 빼기

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b8d108bf-84cb-4f7f-a541-f06f3d5c7962).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Vercel backend connection

The deployment uses the existing Supabase project `ullrbhaflaonvpoadouq`.
`vercel.json` contains only its public URL and publishable key, with browser
values supplied at build time and server values at runtime. Private credentials
must stay in deployment secrets.

Lovable managed login is redirected from `/~oauth/initiate` to the existing
project's OAuth broker. Add `https://papuri-gift.vercel.app` as an allowed
authentication redirect URL in the Lovable project before using sign-in.
Email/password authentication is currently disabled on this backend, so the
Vercel build hides that form. If email authentication is enabled later, update
`VITE_SUPABASE_EMAIL_AUTH_ENABLED` in the deployment configuration.

## Local development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
