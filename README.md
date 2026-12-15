# 짱샘툰 PRO
폴더 최상위 index.html을 시작점으로 사용하세요. 배포용 전체 소스와 WebP 원화가 포함됩니다. 모든 호스트에서 PRO 모드로 열립니다. 별도 프런트엔드 빌드 없이 정적 웹 서버에서 실행할 수 있습니다.
로컬 확인은 이 폴더에서 python -m http.server 8080 실행 후 http://localhost:8080/ 접속.
웹 보관함은 Vercel에서 package.json 의존성을 설치하고 api/library.js에 비공개 Vercel Blob 저장소를 연결해야 합니다. 서버 환경변수 BLOB_READ_WRITE_TOKEN을 사용하세요. 키를 프런트엔드에 넣지 마세요.
개인 작품과 복구 코드 및 인증 정보는 포함하지 않았습니다. 내 웹툰에서 프로젝트 JSON을 내보내고 새 사이트에서 불러오세요. 외부 폰트와 선택형 기기 AI 모델은 인터넷이 필요합니다.
