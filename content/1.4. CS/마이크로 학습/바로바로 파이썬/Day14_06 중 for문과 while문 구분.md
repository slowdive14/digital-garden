---
publish: true
과목: 파이썬
created: '2026-12-27'
cardSummary: '질문 하나로 구분: "돌기 전에 몇 번 돌지 정해져 있나?" 정해져 있으면 for, 모르면 while'
modified: '2026-12-27'
noteType: CS·통계 메모
---

#### 배운 것
질문 하나로 구분: "돌기 전에 몇 번 돌지 정해져 있나?" ==정해져 있으면 for, 모르면 while==

- for = 출석부. 명단에 있는 사람을 한 명씩 다 부르면 끝
- while = 밥 먹기. 배고픈 동안 계속 먹고, 몇 숟갈일지는 미리 모름

```mermaid
flowchart LR
    A{"돌기 전에 횟수나<br/>목록이 정해져 있나?"}
    A -- 예 --> B["for<br/>하나씩 다 꺼내면 끝"]
    A -- 아니오 --> C["while<br/>조건이 거짓이 되면 끝"]
```

```python
# 1. for: "~에서 하나씩 꺼내서"라고 읽는다
for name in ["학생A", "학생B", "학생C"]:   # 목록이 있음 → 3번
    print(name)

for i in range(5):                         # 횟수가 있음 → 5번 (0, 1, 2, 3, 4)
    print(i)

# 2. while: "~인 동안 계속"이라고 읽는다
password = ""
while password != "1234":                  # 몇 번 틀릴지 모름
    password = input("비밀번호: ")
print("통과")

# 3. 같은 일을 둘 다로 해 보면 차이가 보인다 (1, 2, 3 출력)
for i in range(1, 4):      # 시작, 끝, 증가를 for가 알아서 함
    print(i)

i = 1                      # (1) 시작값을 직접 만들고
while i <= 3:              # (2) 조건을 직접 쓰고
    print(i)
    i += 1                 # (3) 직접 올림. 빠뜨리면 무한 반복!

# 4. break와 continue는 둘 다에서 똑같이 쓴다
#    break = 반복 끝내기 / continue = 이번 바퀴만 건너뛰기
```

| 이런 상황이면 | 선택 |
|---|---|
| 리스트, 문자열, 딕셔너리를 하나씩 처리 | for |
| 10번 반복, 구구단 | for |
| 맞는 값을 입력할 때까지 | while |
| 메뉴에서 종료를 고를 때까지 (ATM) | while True + break |

#### 생각
- 

#### Reference
- [[바로바로 파이썬]]

#### 연결
- [[Day14_06 중 while True와 break로 ATM 흐름도]]
	- 사용자가 언제 취소할지 모르므로 while이 맞는 예
- [[Day14_06 중 while문과 continue 흐름도]]
	- 상품 목록이 정해져 있으므로 `for product in products:`로 쓰면 index 없이 더 짧아지는 예
- [[파이썬 프로그래밍 6강 반복 구조]]
	- 방송대 수업에서 다룬 반복 구조
