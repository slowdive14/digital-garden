---
publish: true
과목: 파이썬
created: '2026-12-27'
cardSummary: 'while True는 끝없이 반복하고, break를 만나야만 끝난다. continue는 처음(메뉴)으로 돌아간다'
modified: '2026-12-26'
noteType: CS·통계 메모
---

#### 배운 것
`while True`는 끝없이 반복하고, `break`를 만나야만 끝난다. `continue`는 처음(메뉴)으로 돌아간다

```mermaid
flowchart LR
    A([시작]) --> B["balance = 50000<br/>fee = 1000"]
    B --> C["메뉴 출력<br/>choice 입력"]
    C --> D{"choice는?"}
    D -- "1 / 2 / 3" --> E["amount =<br/>5000 / 10000 / 50000"]
    D -- "4" --> F["거래 취소 출력<br/>break"]
    D -- "그 외" --> G["잘못된 선택 출력<br/>continue"]
    F --> Z([끝])
    G --> C
    E --> H{"amount + fee<br/><= balance?"}
    H -- 예 --> I["balance에서 차감<br/>인출 완료 출력"]
    H -- 아니오 --> J["잔액 부족 출력"]
    I --> C
    J --> C
```

```python
balance = 50000
fee = 1000

print(f"잔액: {balance:,}원 (수수료: {fee:,}원)")

while True:                           # 조건이 항상 참 → break 전까지 계속 반복
    print("\n[인출 금액 선택]")
    print("1. 5000원")
    print("2. 10000원")
    print("3. 50000원")
    print("4. 취소")

    choice = input("선택하세요 (1/2/3/4): ")   # input()은 문자열 → "1"과 비교

    if choice == "1":
        amount = 5000
    elif choice == "2":
        amount = 10000
    elif choice == "3":
        amount = 50000
    elif choice == "4":
        print("거래를 취소합니다.")
        break                         # 반복문을 완전히 빠져나감 → 프로그램 끝
    else:
        print("잘못된 선택입니다")
        continue                      # 아래 인출 코드를 건너뛰고 메뉴로 돌아감

    print(f"\n{amount:,}원 선택")     # 1, 2, 3을 골랐을 때만 여기까지 옴

    if amount + fee <= balance:       # 수수료까지 합쳐서 잔액과 비교
        balance -= (amount + fee)
        print(f"인출 완료! 남은 잔액: {balance:,}원")
    else:
        print(f"잔액 부족 (필요: {amount + fee:,}원)")

# 1 선택 → 6,000원 차감 → 남은 잔액: 44,000원 → 다시 메뉴
# 처음에 3 선택 → 51,000원 필요 → 잔액 부족 → 다시 메뉴
# 4 선택 → 종료
```

#### 생각
- 

#### Reference
- [[바로바로 파이썬]]

#### 연결
- [[Day14_06 중 while문과 continue 흐름도]]
	- 그 노트는 조건이 거짓이 되면 끝나고, 이 노트는 `break`로 끝남
