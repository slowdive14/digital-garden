---
publish: true
과목: 파이썬
created: '2026-12-31'
cardSummary: 'print는 화면으로 보내고, return은 다음 줄로 넘겨준다. 몇 번 출력되는지는 print가 몇 번 실행되는지로 센다'
modified: '2026-12-31'
noteType: CS·통계 메모
---

#### 배운 것
print는 화면으로 보내고, return은 다음 줄로 넘겨준다. 몇 번 출력되는지는 print가 몇 번 실행되는지로 센다

```mermaid
flowchart LR
    A["greet() 실행"] --> B["함수 안의 print"]
    B --> C(["화면: 안녕하세요"])
    A --> D["return 없음<br/>None을 돌려줌"]
    D --> E["result = None<br/>담기만 함"]
    E --> F["print(result)"]
    F --> G(["화면: None"])
```

```python
# 1. 안에 print만 있음 → 안녕하세요, None
def greet():
    print("안녕하세요")      # 화면으로 보냄. result에는 안 담김
                             # return이 없으면 자동으로 None을 돌려줌
result = greet()             # 안녕하세요  ← 함수가 여기서 실행됨
print(result)                # None

# 2. return만 있음 → 안녕하세요 한 번
def greet():
    return "안녕하세요"      # 화면에는 안 나오고 result로 넘어감

result = greet()             # 화면에 아무것도 안 나옴
print(result)                # 안녕하세요

# 3. 둘 다 있음 → 안녕하세요 두 번
def greet():
    print("안녕하세요")
    return "안녕하세요"

result = greet()             # 안녕하세요  ← 안의 print
print(result)                # 안녕하세요  ← 밖의 print
```

```python
# 주의
# - return 뒤에 값을 안 적으면 (return만 쓰면) 똑같이 None
# - 함수 안의 print는 함수를 부를 때마다 실행됨. greet()을 두 번 쓰면 두 번 나옴
# - print(result)를 여러 번 써도 함수가 다시 실행되지는 않음. 받아 둔 값만 다시 찍음
```

#### 생각
- 

#### Reference
- [[바로바로 파이썬]]

#### 연결
- [[Day18_07 중 틀리기 쉬운 return 문제 모음]]
	- 문제 2가 위의 1번 경우
- [[Day15_07 중 print와 return 차이]]
	- 같은 개념을 커피 비유로 설명한 노트
