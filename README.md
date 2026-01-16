# HRBP Academy - HR 데이터 자동화 실습 패키지

## 📦 패키지 구성

```
hr-api-demo/
├── server.js              # Mock API 서버 (Node.js)
├── apps-script-code.js    # Google Apps Script 코드 (복사용)
├── package.json           # Node.js 의존성
└── README.md              # 이 파일
```

## 🚀 빠른 시작

### 1. Mock API 서버 실행 (강사용)

```bash
# 의존성 설치
npm install

# 서버 실행
node server.js
```

서버가 `http://localhost:3000`에서 실행됩니다.

### 2. 외부 접근 가능하게 배포 (권장)

수강생들이 접근할 수 있도록 서버를 배포해야 합니다.

**옵션 A: Render.com (무료)**
1. GitHub에 이 폴더 업로드
2. render.com에서 "New Web Service" 생성
3. GitHub 저장소 연결
4. Build Command: `npm install`
5. Start Command: `node server.js`
6. 배포 완료 후 URL을 수강생에게 공유

**옵션 B: Railway.app (무료)**
1. railway.app 가입
2. "New Project" → "Deploy from GitHub"
3. 저장소 선택 후 자동 배포

**옵션 C: Glitch.com (무료, 가장 쉬움)**
1. glitch.com 접속
2. "New Project" → "Import from GitHub"
3. 즉시 URL 생성됨

### 3. 수강생 실습

1. 배포된 API URL을 수강생에게 공유
2. `apps-script-code.js`의 `API_BASE_URL`을 배포된 URL로 변경하여 공유
3. 실습 워크북 따라하기

## 📡 API 엔드포인트

### 인증
```
POST /api/v1/auth/token
Body: {
  "grant_type": "client_credentials",
  "client_id": "hrbp_academy",
  "client_secret": "demo_secret_2025"
}
```

### 주요 엔드포인트
| 엔드포인트 | 설명 |
|-----------|------|
| GET /api/v1/employees | 구성원 목록 |
| GET /api/v1/employees/stats | 구성원 통계 |
| GET /api/v1/departments | 부서 목록 |
| GET /api/v1/leaves | 휴가 내역 |
| GET /api/v1/leaves/today | 오늘 휴가자 |
| GET /api/v1/work-records | 근무 기록 |
| GET /api/v1/recruitment | 채용 현황 |
| GET /api/v1/dashboard | 대시보드 종합 |

### 데이터 새로고침 (테스트용)
```
POST /api/v1/admin/refresh
```

## 🔐 인증 정보 (실습용)

- **Client ID**: `hrbp_academy`
- **Client Secret**: `demo_secret_2025`

⚠️ 이 정보는 실습용입니다. 실제 플렉스 API 사용 시에는 정식으로 발급받은 인증 정보를 사용하세요.

## 📊 생성되는 Mock 데이터

- 구성원: 85명 (다양한 부서, 직급, 재직 상태)
- 퇴사율: 약 5%
- 휴직자: 약 3%
- 핵심인재: 약 15%
- 휴가 기록: 월 기준 약 50-100건
- 채용 포지션: 7개

## 💡 실제 플렉스 API 전환 시

이 Mock API는 실제 플렉스 API 구조를 참고하여 만들어졌습니다.
실제 전환 시 변경할 부분:

1. `API_BASE_URL` → `https://api.flex.team`
2. `CLIENT_ID`, `CLIENT_SECRET` → 플렉스에서 발급받은 값
3. API 응답 필드명 → 플렉스 Developer Center 문서 참고

## 🆘 트러블슈팅

**Q: 서버가 시작되지 않아요**
```bash
npm install  # 의존성 다시 설치
node server.js
```

**Q: API 호출 시 401 에러**
- 토큰이 만료되었거나 잘못된 경우
- client_id, client_secret 확인

**Q: CORS 에러**
- 서버에 이미 CORS 설정이 되어 있습니다
- 브라우저 캐시 삭제 후 재시도

---

Made with ❤️ by HRBP Academy
