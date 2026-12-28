---
publish: true
과목: 파이썬
created: '2026-12-28'
cardSummary: return은 기계에서 완성품이 나오는 출구. 함수의 결과를 다음 단계에 이어서 쓰려고 필요하다
modified: '2026-12-28'
noteType: CS·통계 메모
---

#### 배운 것
return은 기계에서 완성품이 나오는 출구. 함수의 결과를 다음 단계에 이어서 쓰려고 필요하다

```python
# 1. return이 있을 때: 기계 두 대가 이어진다
def wash_rice(rice):           # 1번 기계: 쌀 씻기
    return "깨끗한 " + rice

def cook_rice(rice):           # 2번 기계: 밥 짓기
    return rice + "로 지은 밥"

washed = wash_rice("쌀")       # 호출한 자리가 return 값으로 바뀜 → washed = "깨끗한 쌀"
bap = cook_rice(washed)        # 받은 쌀을 다음 기계에 넣음 → bap = "깨끗한 쌀로 지은 밥"
print(bap)                     # 깨끗한 쌀로 지은 밥

```

```python
# 2. return이 없을 때: 출구가 없어서 쌀이 기계 안에 갇힌다
def wash_rice(rice):
    print("깨끗한 " + rice)    # 보여 주기만 함

def cook_rice(rice):
    return rice + "로 지은 밥"

washed = wash_rice("쌀")       # 화면에는 "깨끗한 쌀"이 나오지만 washed는 None
bap = cook_rice(washed)        # TypeError: None과 글자는 더할 수 없음
```

#### 생각
- 

#### Reference
- [[바로바로 파이썬]]

#### 연결
- [[Day15_07 중 print와 return 차이]]
	- print는 사람에게 보여 주기, return은 프로그램에 넘겨주기
- [[Day15_07 중 매개변수와 인수 차이]]
	- 인수는 기계의 입구로 넣는 값, return은 출구로 나오는 값
