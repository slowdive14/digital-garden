---
publish: true
과목: 파이썬
created: '2026-12-31'
cardSummary: 총정리 퀴즈 3번 틀렸는데 이와 관련하여 정리함.
modified: '2026-12-31'
noteType: CS·통계 메모
---

#### 배운 것
돌려주는 것(return)과 화면에 나오는 것(print)은 별개다

```python
# 푸는 순서
# 1. 함수이름()이 보이면 = 옆에 있어도 일단 함수 안으로 들어가 print부터 확인
# 2. return을 만나면 함수가 바로 끝남. 아래 줄은 실행 안 됨
# 3. 돌려받은 값은 바깥에서 print해야 보임. return이 없으면 돌려받은 값은 None
```

화면에 무엇이 나올까? (답은 눌러서 펼치기)

문제 1

```python
def intro(name, age=20):
    print(name, age)

intro("바로")
```

> [!success]- 답
> 바로 20
> - 돌려받은 None은 바깥에 print가 없어서 안 보임

문제 2

```python
def greet():
    print("안녕하세요")

result = greet()
print(result)
```

> [!success]- 답
> 안녕하세요
> None
> - result = greet() 줄에서 함수가 실제로 실행됨

문제 3

```python
def add(a, b):
    print(a + b)

x = add(2, 3)
print(x)
```

> [!success]- 답
> 5
> None
> - 5는 함수 안의 print, None은 바깥 print

문제 4

```python
def double(n):
    print("계산 중")
    return n * 2

y = double(4)
print(y)
```

> [!success]- 답
> 계산 중
> 8

문제 5

```python
def check(n):
    print("시작")
    return n + 1
    print("끝")

check(5)
```

> [!success]- 답
> 시작
> - "끝"은 return 아래라서 실행 안 됨
> - 6은 돌려받았지만 바깥에 print가 없어서 안 보임

문제 6

```python
def test(n):
    if n > 0:
        return "양수"
    print("확인")
    return "양수 아님"

test(3)
print(test(-1))
```

> [!success]- 답
> 확인
> 양수 아님
> - test(3)은 "양수"를 돌려주고 바로 끝남. 바깥에 print가 없어서 안 보임

#### 생각
- 총정리 퀴즈 3번 틀렸는데 이와 관련하여 정리함.

#### Reference
- [[바로바로 파이썬]]

#### 연결
- [[Day15_07 중 print와 return 차이]]
	- 이 문제들의 바탕이 되는 개념
- [[Day18_07.4 중 재귀 함수 카운트다운]]
	- return이 함수를 바로 끝내는 또 다른 예
