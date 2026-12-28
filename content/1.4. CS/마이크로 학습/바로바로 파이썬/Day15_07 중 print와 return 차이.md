---
publish: true
과목: 파이썬
created: '2026-12-28'
cardSummary: 'print는 화면에 보여 주기만 하고, return은 값을 호출한 곳에 건네준다'
modified: '2026-12-28'
noteType: CS·통계 메모
---

#### 배운 것
print는 화면에 보여 주기만 하고, return은 값을 호출한 곳에 건네준다

```python
# 비유: print  = 커피를 유리창 너머로 보여 주기만 함 (마실 수 없음)
#       return = 커피를 내 손에 건네줌 (마시거나 들고 갈 수 있음)

def add_print(a, b):
    print(a + b)               # 보여 주기만

def add_return(a, b):
    return a + b               # 건네주기

x = add_print(3, 5)            # 화면에 8이 나옴
print(x)                       # None  ← x에는 아무것도 안 담김

y = add_return(3, 5)           # 화면에는 아무것도 안 나옴
print(y)                       # 8     ← y에 8이 담김
print(y * 2)                   # 16    ← 받은 값으로 계산도 가능

# return을 쓴 함수의 결과를 화면에서 보려면 print로 감싼다
def greet(name):
    return "안녕하세요! " + name + " 님!"

print(greet("바로"))           # 안녕하세요! 바로 님!
# (1) greet가 문장을 건네줌 → (2) print가 받아서 화면에 보여 줌
```

#### 생각
- 

#### Reference
- [[바로바로 파이썬]]

#### 연결
- [[Day15_07 중 매개변수와 인수 차이]]
	- 인수는 함수에 넣는 값, return은 함수에서 나오는 값
