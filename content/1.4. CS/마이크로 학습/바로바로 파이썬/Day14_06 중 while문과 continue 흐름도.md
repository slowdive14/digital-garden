---
publish: true
과목: 파이썬
created: '2026-12-27'
cardSummary: continue는 이번 바퀴의 남은 코드를 건너뛰고 바로 다음 바퀴(조건 검사)로 돌아간다
modified: '2026-12-26'
noteType: CS·통계 메모
---

#### 배운 것
`continue`는 이번 바퀴의 남은 코드를 건너뛰고 바로 다음 바퀴(조건 검사)로 돌아간다

```mermaid
flowchart LR
    A([시작]) --> B["index = 0"]
    B --> C{"index < len(products)?<br/>(5보다 작은가)"}
    C -- 예 --> D["product = products[index]"]
    D --> E["index += 1"]
    E --> F{"stock == 0?"}
    F -- 예 --> G["continue<br/>(출력 건너뜀)"]
    G --> C
    F -- 아니오 --> H["print(이름: 재고)"]
    H --> C
    C -- 아니오 --> I([끝])
```

```python
products = [
    {"name": "사과", "stock": 10},
    {"name": "바나나", "stock": 0},
    {"name": "오렌지", "stock": 5},
    {"name": "포도", "stock": 0},
    {"name": "수박", "stock": 3}
]

print("판매 가능한 상품:")

index = 0
while index < len(products):      # 0~4번까지 5바퀴
    product = products[index]     # 이번 상품 꺼내기
    index += 1                    # ★ continue보다 먼저 올려야 함 (뒤에 두면 무한 반복)

    if product["stock"] == 0:     # 재고 0이면
        continue                  # 아래 print를 건너뛰고 while 조건으로 돌아감

    print(f"- {product['name']}: {product['stock']}개")

# 판매 가능한 상품:
# - 사과: 10개
# - 오렌지: 5개
# - 수박: 3개      (바나나, 포도는 continue로 건너뜀)
```

#### 생각
- 

#### Reference
- [[바로바로 파이썬]]

#### 연결
- [[Day09_04.3 딕셔너리 중 리스트와 딕셔너리 중첩 구분]]
	- products는 리스트 안에 딕셔너리 구조. `products[index]["stock"]`처럼 번호 → 키 순서로 꺼냄
