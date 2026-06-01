---
name: bizinfo-orchestrator
description: "bizinfo_bot 에이전트 팀을 조율하는 오케스트레이터. 새 기능 추가, 버그 수정, UI 개선, 데이터 파이프라인 수정, 챗봇 개선 등 bizinfo_bot 개발 작업 요청 시 반드시 이 스킬을 사용할 것. 후속 작업: 이전 결과 수정, 부분 재실행, 기능 보완, 다시 만들어줘, 업데이트 등 모든 재작업 요청에도 이 스킬을 사용."
---

# bizinfo_bot Orchestrator

소상공인 창업지원 정책 정보 서비스(bizinfo_bot)의 에이전트 팀을 조율하여 기능 개발 산출물을 생성하는 통합 스킬.

## 실행 모드: 하이브리드

| Phase | 모드 | 이유 |
|-------|------|------|
| Phase 2 (분석) | 서브 에이전트 | architect 1명이 독립적으로 설계, 팀 통신 불필요 |
| Phase 3 (구현) | 에이전트 팀 | frontend-dev ↔ backend-dev 실시간 API 계약 조율 필요 |
| Phase 4 (검증) | 서브 에이전트 | qa-agent 1명이 독립 검증, 편향 없는 리뷰 |

## 에이전트 구성

| 에이전트 | 타입 | 역할 | 출력 |
|---------|------|------|------|
| architect | Explore | 요구사항 분석 + 기술 설계 | `_workspace/01_architect_design.md` |
| frontend-dev | general-purpose | React/TypeScript 구현 | `_workspace/02_frontend_changes.md` + src/ 파일 수정 |
| backend-dev | general-purpose | API/Supabase/Cron 구현 | `_workspace/02_backend_changes.md` + api/ 파일 수정 |
| qa-agent | general-purpose | 경계면 교차 검증 | `_workspace/03_qa_report.md` |

## 워크플로우

### Phase 0: 컨텍스트 확인

`_workspace/` 디렉토리 존재 여부 확인:
- **미존재** → 초기 실행. Phase 1 진행
- **존재 + 사용자가 부분 수정 요청** → 부분 재실행. 해당 에이전트만 재호출. 기존 산출물 중 수정 대상만 덮어쓴다
- **존재 + 새 기능 요청** → 새 실행. 기존 `_workspace/`를 `_workspace_{YYYYMMDD_HHMMSS}/`로 이동 후 Phase 1 진행

### Phase 1: 준비

1. 사용자 요청 파악 (기능 추가 / 버그 수정 / UI 개선 / 데이터 파이프라인 수정 / 챗봇 개선)
2. `_workspace/` 디렉토리 생성
3. 사용자 요청을 `_workspace/00_request.md`에 저장

### Phase 2: 설계 (서브 에이전트)

**실행 모드:** 서브 에이전트

architect를 서브 에이전트로 호출한다:

```
Agent(
  subagent_type: "architect",
  model: "opus",
  prompt: "
    bizinfo_bot 프로젝트를 분석하고 다음 요청을 구현하기 위한 설계 문서를 작성하라.

    [사용자 요청]
    {_workspace/00_request.md 내용}

    [프로젝트 경로]
    C:\\Users\\parts\\bizinfo_bot

    설계 문서를 `_workspace/01_architect_design.md`에 저장하라.
    포함 항목: 기능 목표, 프론트엔드 변경 목록, 백엔드 변경 목록,
    Supabase 스키마 변경 여부, TypeScript 인터페이스 계약, 구현 우선순위.
  "
)
```

### Phase 3: 구현 (에이전트 팀)

**실행 모드:** 에이전트 팀

1. 팀 구성:
```
TeamCreate(
  team_name: "bizinfo-dev-team",
  members: [
    {
      name: "frontend-dev",
      agent_type: "frontend-dev",
      model: "opus",
      prompt: "
        bizinfo_bot 프론트엔드 개발자입니다.
        `_workspace/01_architect_design.md`를 읽고 프론트엔드 구현을 담당하라.
        프로젝트 경로: C:\\Users\\parts\\bizinfo_bot
        백엔드 API 형식이 변경되면 backend-dev에게 SendMessage로 확인하라.
        완료 시 리더에게 보고하라.
      "
    },
    {
      name: "backend-dev",
      agent_type: "backend-dev",
      model: "opus",
      prompt: "
        bizinfo_bot 백엔드 개발자입니다.
        `_workspace/01_architect_design.md`를 읽고 백엔드 구현을 담당하라.
        프로젝트 경로: C:\\Users\\parts\\bizinfo_bot
        API 응답 형식을 변경하면 즉시 frontend-dev에게 SendMessage로 통보하라.
        완료 시 리더에게 보고하라.
      "
    }
  ]
)
```

2. 작업 등록:
```
TaskCreate(tasks: [
  {
    title: "설계 문서 확인",
    description: "_workspace/01_architect_design.md 읽기",
    assignee: "all"
  },
  {
    title: "프론트엔드 구현",
    description: "architect 설계에 따라 src/ 파일 수정",
    assignee: "frontend-dev",
    depends_on: ["설계 문서 확인"]
  },
  {
    title: "백엔드 구현",
    description: "architect 설계에 따라 api/ 파일 수정",
    assignee: "backend-dev",
    depends_on: ["설계 문서 확인"]
  }
])
```

3. 팀원들이 자체 조율하며 병렬 구현한다. 리더는 완료 알림을 대기한다.

4. 구현 완료 후 팀 정리:
```
TeamDelete("bizinfo-dev-team")
```

### Phase 4: 검증 (서브 에이전트)

**실행 모드:** 서브 에이전트

qa-agent를 서브 에이전트로 호출한다:

```
Agent(
  subagent_type: "qa-agent",
  model: "opus",
  prompt: "
    bizinfo_bot 프로젝트의 통합 품질 검증을 수행하라.
    프로젝트 경로: C:\\Users\\parts\\bizinfo_bot

    검증 대상:
    1. _workspace/02_frontend_changes.md의 변경 사항
    2. _workspace/02_backend_changes.md의 변경 사항
    3. BizinfoPolicy 타입(src/lib/BizinfoApi.ts) ↔ api/policies.js 응답 shape 일치 여부
    4. 필드명 케이스 변환 체인 (API → DB → 프론트) 검증
    5. 새 API 엔드포인트의 CORS 헤더 포함 여부

    결과를 `_workspace/03_qa_report.md`에 저장하라.
  "
)
```

### Phase 5: 결과 보고

1. `_workspace/03_qa_report.md` 읽기
2. Critical 버그가 있으면:
   - 해당 에이전트를 서브 에이전트로 재호출하여 수정
   - 수정 후 Phase 4 재실행
3. 사용자에게 요약 보고:
   - 구현된 기능 목록
   - 수정된 파일 목록
   - QA 결과 (통과 / 수정된 버그)
   - 수동 확인 필요 항목

## 데이터 흐름

```
[요청] → [architect: 설계]
              ↓
    _workspace/01_architect_design.md
              ↓
    ┌─────────────────────────┐
    │  에이전트 팀             │
    │ [frontend-dev] ←→ [backend-dev] │
    │    src/ 수정    api/ 수정  │
    └─────────────────────────┘
              ↓
    _workspace/02_*_changes.md
              ↓
    [qa-agent: 경계면 검증]
              ↓
    _workspace/03_qa_report.md
              ↓
    [결과 보고]
```

## 에러 핸들링

| 상황 | 전략 |
|------|------|
| architect 설계 실패 | 1회 재시도. 재실패 시 설계 없이 사용자에게 요구사항 재확인 요청 |
| frontend-dev 구현 실패 | SendMessage로 상태 확인 → 재시작. 재실패 시 해당 파일 수동 구현 요청 |
| backend-dev 구현 실패 | 동일. 백엔드 미완료 시 frontend-dev에게 mock 모드로 전환 지시 |
| QA Critical 버그 2회 이상 | 사용자에게 알리고 수동 수정 요청 |
| 팀원 간 API 계약 충돌 | _workspace/conflict.md에 양측 주장 기록, 사용자 결정 요청 |

## 테스트 시나리오

### 정상 흐름
1. 사용자: "정책 검색 필터 기능 추가해줘"
2. architect: 검색 필터 UI 컴포넌트 + API 쿼리 파라미터 설계
3. frontend-dev: SearchFilter.tsx 컴포넌트 생성, App.tsx에 통합
4. backend-dev: policies.js에 keyword 쿼리 파라미터 추가, Supabase ilike 쿼리
5. qa-agent: API 응답 필드 일치 확인, TypeScript 타입 검증
6. 결과: 검색 기능 구현 완료 보고

### 에러 흐름
1. backend-dev가 API 응답에 `keyword_matched` 필드를 추가했으나 frontend-dev 타입에 미반영
2. qa-agent가 타입 불일치 Critical 버그 탐지
3. 리더가 frontend-dev를 재호출하여 타입 수정
4. Phase 4 재실행 → 통과
