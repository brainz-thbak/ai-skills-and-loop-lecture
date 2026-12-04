---
id: example-skill-sets
title: 예시 스킬 셋 — gstack과 pstack
toc: 예시 스킬 셋
---

스킬을 처음부터 쓰기 전에, 공개된 스킬 묶음이 같은 문제를 어떻게 나눠 담았는지 보면 출발점을 잡기 쉽습니다. 여기서는 성격이 다른 두 가지를 봅니다. 둘 다 MIT 라이선스이고 Codex에서 쓸 수 있습니다.

### gstack — 개발 단계마다 스킬 하나

gstack은 Garry Tan이 만든 스킬 묶음입니다. 아이디어 검토부터 PR까지, 개발 단계마다 스킬을 하나씩 둡니다. [@36]

| 단계 | 스킬 | 하는 일 |
|---|---|---|
| 설계 | `/office-hours`, `/autoplan` | 코드를 쓰기 전에 아이디어를 반박하고 계획을 검토한다 |
| 리뷰 | `/review` | diff에서 출시를 막을 버그를 찾는다 |
| QA | `/qa` | 실제 브라우저·API로 버그를 재현하고, 원인을 고친 뒤 다시 확인한다 |
| 출시 | `/gstack-ship` | 리뷰 패널과 테스트를 돌리고, 무엇을 확인했는지 담아 PR을 연다 |

이 자료의 내용과 맞닿는 지점은 두 가지입니다.

- **평가로 스킬을 남기고 지웁니다.** 4장처럼 스킬 없는 같은 모델을 기준선으로 두고 평가 결과를 공개합니다. 기준선보다 나은 결과를 보이지 못한 스킬은 삭제합니다. `/investigate`는 통제된 평가에서 측정 가능한 이득이 없어 빠졌습니다.
- **매번 지켜야 할 것은 훅에 둡니다.** Claude Code에 설치하면 위험한 셸 명령을 잡는 `PreToolUse` 훅과, 계약을 맺은 스킬이 필요한 산출물 없이 끝나려 하면 한 번 막는 `Stop` 훅이 기본으로 등록됩니다. 3장의 `loop-stop.sh`, 5장의 변경 메모 훅과 같은 방식입니다.

Codex CLI에서는 `--host codex`로 설치하고, `$review`, `$gstack-ship`, `$office-hours`처럼 `$`로 호출합니다.

```bash gstack · Codex CLI 설치
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git
cd gstack && ./setup --host codex
```

### pstack — 작업 원칙마다 스킬 하나

pstack은 React 코어 팀의 Lauren Tan(poteto)이 Cursor에서 쓰는 스킬 묶음입니다. 원본은 Cursor 플러그인으로 공개되어 있습니다. 코드를 많이 쓰는 것보다 적게, 더 높은 품질로 쓰는 것을 목표로 합니다. [@37]

진입점은 `poteto-mode` 하나입니다. 요청을 읽고 버그 수정, 기능, 리팩터링, 성능 개선 같은 플레이북 22개 가운데 하나를 고른 뒤, 단계마다 필요한 스킬을 부릅니다. 나머지 스킬은 크게 두 종류입니다.

| 종류 | 예 | 담은 것 |
|---|---|---|
| 원칙 | `principle-prove-it-works` | 대리 지표나 자기 보고가 아니라 실제 결과물로 검증한다 |
| | `principle-fix-root-causes` | 증상을 따라가 처음 잘못된 곳을 고친다 |
| | `principle-encode-lessons-in-structure` | 같은 지시를 두 번 쓰게 되면 린트·검사·스크립트로 옮긴다 |
| 작업 흐름 | `tdd`, `architect`, `interrogate` | 테스트 먼저 쓰기, 구조 먼저 설계하기, 변경을 공격해 약점 찾기 |

`principle-prove-it-works`는 1장의 보고와 증거를, `principle-encode-lessons-in-structure`는 5장의 스킬 밖의 규칙을 각각 한 장의 스킬로 담은 셈입니다.

Codex에서는 Michael Denyer의 포트 `pstack-claude`로 설치합니다. 원본을 따라가면서 Claude Code, Codex 등 여러 하네스에 맞게 옮긴 것으로, 세션 시작 훅이 작업을 `poteto-mode`로 보내 줍니다. Codex에서는 이 훅을 `/hooks`에서 신뢰해야 동작합니다. [@38]

```bash pstack · Codex 설치 (포트)
codex plugin marketplace add michael-denyer/pstack-claude
codex plugin add pstack@pstack-claude
```

설치한 뒤에는 `$poteto-mode`로 호출합니다.

### 두 스킬 셋 비교

| | gstack | pstack |
|---|---|---|
| 스킬을 나눈 단위 | 개발 단계 | 작업 원칙과 플레이북 |
| 진입점 | 단계별 스킬을 직접 호출 | `poteto-mode` 하나 |
| 훅 | 위험 명령 가드, 스킬 계약 `Stop` 훅 (Claude Code) | 작업을 `poteto-mode`로 보내는 세션 시작 훅 (포트) |
| Codex에서 쓰기 | `./setup --host codex` | 포트 `pstack-claude` |

> [!주의]
> 외부 스킬 셋도 4장과 같은 방식으로 도입합니다. 팀의 과제로 기준선과 비교해 보고, 효과가 확인된 스킬만 남깁니다. gstack이 공개한 평가에도 단서가 붙어 있습니다. `/review` 평가에서는 세션 비용이 8.9배였고, 테스트에 쓴 버그 대부분이 gstack 자신의 과거 리뷰에서 나왔습니다. 또 gstack은 두 번째 모델 리뷰를 위해 코드를 Codex나 Claude Code로 보내며, 이 기능은 기본으로 켜져 있습니다. [@36]
