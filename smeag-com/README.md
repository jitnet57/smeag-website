# smeag.com 신규 사이트 (Node.js + FastAPI)

기존 smeag.com(HTTP 전용 PHP)의 **화면은 그대로 두고 기술만 바꾼 클론**입니다.

```
브라우저 ──HTTPS──▶ Caddy ──▶ web (Node.js/Express, SSR) ──서비스 토큰──▶ api (FastAPI) ──▶ DB
                    :443        기존 화면 35페이지·폼·관리자                내부 네트워크 전용
```

| 폴더 | 역할 |
|---|---|
| `web/` | Express 5 + Nunjucks. 기존 페이지를 서버에서 렌더링, 기존 `.php` 주소 → 확장자 없는 같은 주소로 301, 문의 폼, 관리자 화면 `/admin` |
| `web/tools/import-legacy.mjs` | 기존 사이트 미러(HTML·CSS·이미지)를 이 앱의 템플릿·자산으로 변환하는 가져오기 스크립트 |
| `api/` | FastAPI + SQLAlchemy. 문의 저장, 폼 선택지, 관리자 인증, 감사 로그 |
| `deploy/Caddyfile` | 자동 HTTPS(Let's Encrypt), HSTS, www → 루트 리다이렉트 |

### 클론 방식

`npm run import:legacy -- <미러 폴더>`가 기존 페이지마다 다음을 수행합니다(다시 실행해도 같은 결과).

- 브라우저와 같은 HTML 파서(parse5)로 읽어 **헤더(메뉴)·푸터는 공통 템플릿**, 본문은 `views/legacy/pages/<경로>.njk`로 분리
- **모든 `<script>`, 인라인 이벤트(`onclick` 등), `javascript:` 링크, HTML 주석, Facebook·GTranslate·reCAPTCHA 위젯 제거**
- `style="..."` 속성을 생성된 CSS 클래스로 바꿔 **엄격한 CSP(`unsafe-inline` 없음)** 유지, `<style>` 블록은 원래 순서대로 별도 파일
- 링크를 새 주소로, 이미지·CSS를 `/legacy/…`로 바꾸고, HTTP 자산은 HTTPS로 승격
- 홈 화면이 AJAX로 늦게 불러오던 섹션(`smeag_load11~13.php`)은 서버에서 바로 넣음
- Google Form 문의 → 자체 보안 문의 폼, YouTube → `youtube-nocookie.com`

jQuery 2개 버전 + 플러그인 10여 개(Revolution Slider, Owl Carousel, Magnific/Fancybox, meanmenu, sticky, Bootstrap JS)는 **자체 스크립트 하나(`public/js/legacy.js`)**로 대체했습니다. 기존 CSS가 그대로 적용되도록 같은 마크업 구조를 만들어 줍니다. Bootstrap 3.3.6은 CSS·폰트만 포함하고(JS의 알려진 XSS 취약점 회피), Font Awesome·웹폰트도 자체 호스팅합니다.

**학비·입학일·에이전시 표(smeadmin.com)**와 **후기·영상 게시판(info.smeag.com)**은 HTTP만 지원해 HTTPS 페이지에 직접 넣을 수 없습니다. `/embed/smeadmin/…`, `/embed/info/…`가 허용 목록의 경로만 서버에서 가져와 **sandbox iframe**으로 보여 줍니다.
- sandbox라 출처가 분리되어 우리 쿠키·페이지에 접근 불가, 메인 CSP의 `script-src`는 `/static/js/`로 한정 → 프록시된 JS는 사이트 페이지에서 실행될 수 없음
- Google Analytics 태그 제거, 페이지 요청은 분당 120회 제한, 정적 파일은 메모리 캐시(64MB/1일)로 원 서버 부하 차단
- 두 서버에 HTTPS가 생기거나 데이터를 FastAPI로 옮기면 프록시는 없애도 됨

## 보안 설계

**전송·헤더**
- HTTPS 전용(Caddy 자동 인증서), HSTS 2년, HTTP → HTTPS 리다이렉트
- CSP `script-src 'self'; style-src 'self'` — 인라인 스크립트·스타일·이벤트 속성 0개(테스트로 강제), 외부 CDN 0개(폰트도 자체 호스팅)
- `frame-ancestors 'none'`, nosniff, Referrer-Policy, Permissions-Policy, `X-Powered-By` 제거

**입력·출력**
- Nunjucks autoescape: 모든 출력 HTML 이스케이프
- 폼: CSRF(서명된 SameSite=Strict 쿠키 + 히든 필드 이중 제출) + Origin / Sec-Fetch-Site 검사
- API: Pydantic `extra="forbid"`, 길이 제한, 캠퍼스·코스·국적·메신저는 허용 목록만, 제어문자 제거, 한 줄 필드의 줄바꿈 차단(메일 헤더 주입 방지), 링크 3개 이상 스팸 차단
- 검증 오류 응답에 입력값을 되돌려 보내지 않음
- 요청 크기 제한: Caddy 64KB, Node 16KB, API 32KB
- SQL은 전부 ORM 바인딩 파라미터, 검색어의 LIKE 와일드카드 이스케이프

**남용 방지**
- 레이트리밋: 전체 300회/분, 문의 5회/15분(Node) + 5회/시간(API, IP 해시 기준), 로그인 10회/15분
- 허니팟 필드: 봇 제출은 API에 도달하지 않음
- 원본 IP는 저장하지 않고 salt 해시만 저장

**관리자**
- 비밀번호 argon2id, 12자 이상, 계정명 포함 금지
- 5회 실패 시 15분 잠금, 없는 계정과 잠긴 계정도 같은 응답·같은 연산 시간(계정 존재 여부 노출 방지)
- JWT HS256(알고리즘 고정, iss/aud/exp/nbf 필수) 30분 만료, `token_version`으로 로그아웃·비밀번호 변경 시 기존 토큰 전부 무효화
- 토큰은 서명된 HttpOnly·Secure·SameSite=Strict `__Host-` 쿠키에만 보관
- `/admin`은 `no-store`, `noindex`, 선택적으로 사무실 IP 허용 목록(`ADMIN_ALLOW_IPS`)
- 로그인 성공/실패/잠금, 상태 변경은 감사 로그(`/admin/audit`)에 기록

**인프라**
- API는 외부 포트 없음(Docker internal 네트워크), 서비스 토큰 없이는 모든 엔드포인트 401
- 운영 모드에서 `/docs`, `/openapi.json` 비활성화, TrustedHost 검사
- 컨테이너: non-root, read-only 파일시스템, `cap_drop: ALL`, `no-new-privileges`
- 비밀값 4개는 서로 달라야 하며 32자 미만이면 기동 거부

## 로컬 실행

```bash
# 1) API
cd api
uv sync
export SMEAG_SERVICE_TOKEN=$(openssl rand -hex 32) SMEAG_JWT_SECRET=$(openssl rand -hex 32) SMEAG_IP_HASH_SALT=$(openssl rand -hex 16)
uv run python -m scripts.create_admin office      # 비밀번호는 터미널에서 입력
uv run uvicorn app.main:app --port 8000

# 2) Web (다른 터미널, 같은 SMEAG_SERVICE_TOKEN 사용)
cd web
npm ci
COOKIE_SECRET=$(openssl rand -hex 32) SMEAG_SERVICE_TOKEN=<위와 동일> npm run dev
# → http://localhost:3000 , 관리자 http://localhost:3000/admin
```

## 테스트

```bash
cd api && uv run pytest      # 14개: 서비스 토큰, 입력 검증, 레이트리밋, 크기 제한, JWT 위조, 로그인 잠금, 로그아웃 무효화
cd web && npm test           # 14개: 35페이지 렌더링, 보안 헤더, 인라인 스크립트·HTTP 자산 0, 301, 번역 메뉴 오픈 리다이렉트 차단,
                             #       smeadmin 프록시 허용 목록, CSRF, 교차 출처 차단, 허니팟, XSS 이스케이프, 관리자 보호
```

## 운영 배포

```bash
cp .env.example .env     # 비밀값 4개를 각각 openssl rand -hex 32 로 생성
docker compose up -d --build
docker compose exec api python -m scripts.create_admin office
```

DNS의 `smeag.com`, `www.smeag.com` A 레코드를 서버로 향하게 하면 Caddy가 인증서를 자동 발급합니다.

## 오픈 전 남은 일

- 후기·영상 게시판과 학비 계산기는 기존 서버를 프록시로 보여 주는 중 → 장기적으로 데이터를 FastAPI(Supabase)로 이전
- 기존 서버에서도 404였던 이미지 56개(원본과 동일하게 깨져 있음)
- 번역 메뉴는 Google 번역 프록시(translate.goog) 링크라 실제 도메인에서만 동작
- 메일 알림용 SMTP 계정 (`.env`의 `SMEAG_SMTP_*`)
- 여러 대로 확장할 경우 레이트리밋을 Redis로 이동

## 문의 저장소: Supabase 모드 (smeag.com 운영 방식)

`SUPABASE_URL`이 있으면 웹 서버가 FastAPI 대신 Supabase(`smeag-mocktest` 프로젝트)에 직접 저장합니다 (`web/src/backend.js`).

- 테이블: `web_inquiries`(문의), `web_admin_users`(관리자, scrypt), `web_audit_log`(감사). RLS 켜짐, 정책 없음 → service_role 전용
- 환경 변수: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (필수), `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASSWORD` `MAIL_FROM` `MAIL_TO` (메일 알림, 선택 — Gmail은 `smtp.gmail.com` / 465 / 앱 비밀번호)
- 관리자 계정 만들기·비밀번호 재설정: `cd web && node --env-file=.env tools/create-admin.mjs <아이디>`
- 확인: https://smeag.com/admin
