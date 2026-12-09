# Bằng Chứng Thực Hiện (Evidence Pack) – Lab 08 (Session 8)

- **Sinh viên thực hiện:** Mai Xuân Tùng (`DE180507`)
- **Mục tiêu Session 8:** Thực hiện nghiên cứu so sánh Human Review vs. AI Review dựa trên dữ liệu thật (`docs/review-comparison.md`) và sửa toàn bộ 5 lỗi trong `bug-hunt/` theo phương pháp khoa học *Reproduce → Isolate → Hypothesise → Fix → Regression Test* (`docs/bug-hunt.md`).

## 1. Chuỗi Prompt Gỡ Lỗi Có Hệ Thống (Systematic Debugging Prompt Pattern)
```text
Bug: "I created a task with the tag urgent. Then my teammate created a task with no tags, and it showed up as urgent too."
Steps to reproduce: POST /api/tasks with tags:["urgent"], then POST /api/tasks without tags.
Expected: second task has tags: []. Actual: second task has tags: ["urgent"].
First write a failing test in tests/bug-hunt-regression.test.js that reproduces this. Do not fix anything yet.
```
Sau khi xác nhận bài test fail đỏ:
```text
Here is my hypothesis: createTask() in src/store.js calls Object.assign(DEFAULT_TASK, ...) which mutates the module-level DEFAULT_TASK object, AND { ...task } only shallow-copies the shared DEFAULT_TASK.tags array reference.
Check whether my hypothesis is correct by reading src/store.js. Fix the root cause without sharing mutable state across calls.
```

## 2. Kết Quả Kiểm Thử Thực Tế
- `evidence/bug-hunt-test-output.txt` — **8/8 tests PASS** (`tests/basic.test.js` 3 tests + `tests/bug-hunt-regression.test.js` 5 tests).
- Báo cáo nghiên cứu Review: [`docs/review-comparison.md`](../docs/review-comparison.md).
- Báo cáo phân tích 5 Bug: [`docs/bug-hunt.md`](../docs/bug-hunt.md).
