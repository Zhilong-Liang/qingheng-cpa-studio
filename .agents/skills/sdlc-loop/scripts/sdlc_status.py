#!/usr/bin/env python3
"""SDLC Loop status, initializer, and traceability checker.

Zero-dependency helper for the `sdlc-loop` Antigravity skill.
Computes loop position strictly from files on disk under `docs/sdlc/`.
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

STAGES = [
    ("srs.md", "Phase 1: Requirements Refinement"),
    ("ui-design.md", "Phase 2: UI/UX Design"),
    ("architecture.md", "Phase 3a: Architecture Design"),
    ("tasks.md", "Phase 3b: Vertical Slice Plan"),
    ("verification.md", "Phase 5: Verification Report"),
]

SKELETONS = {
    "srs.md": """# 软件需求规格说明（SRS）

- **项目/功能**：TBD
- **级别**：L
- **状态**：Draft

## 1. 产品快照
- **目标用户**：
- **核心痛点**：
- **预期结果**：
- **本次不做（Out of Scope）**：

## 2. 功能需求（FR）

| ID | 优先级 | 需求描述（EARS 句式） | 验收标准（AC） | 状态 |
| :--- | :--- | :--- | :--- | :--- |

## 3. 非功能需求（NFR）

| ID | 维度 | 量化目标 | 验证方式 |
| :--- | :--- | :--- | :--- |

## 4. 关键假设与待确认项
""",
    "ui-design.md": """# UI/UX 设计文档

- **设计风格**：TBD
- **反模式（避免）**：TBD

## 1. 页面清单与信息架构

| ID | 路由/名称 | 关联 FR | 类型 | 说明 |
| :--- | :--- | :--- | :--- | :--- |

## 2. 核心用户流

## 3. Design Tokens

## 4. 四态矩阵

| SCR / 组件 | Loading | Empty | Error | Success |
| :--- | :--- | :--- | :--- | :--- |

## 5. 响应式与无障碍约束
""",
    "architecture.md": """# 架构设计文档

## 1. 系统与容器视图

## 2. 关键时序图

## 3. 架构决策记录（ADR）

## 4. 数据模型与接口契约

## 5. 测试策略（全流程统一遵守）
- **静态检查命令**：TBD
- **单测/集成测试命令**：TBD
- **Browser / E2E 必测路径**：TBD
""",
    "tasks.md": """# 垂直切片实施计划

<!-- Use `- [ ] **FEAT-001: ...**` and `- [x] **FEAT-001: ...**` -->
""",
    "defects.md": """# 缺陷台账（Defects Ledger）

| ID | 级别 | 关联 FR/FEAT | 症状与复现步骤 | 根因分析 | 修复与防回归验证 | 尝试次数 | 状态 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
""",
    "verification.md": """# 验收验证报告

- **验证日期**：TBD
- **结论**：PENDING

## 1. 确定性工程检查

## 2. Browser / 视觉与交互核验

## 3. 需求覆盖核对

## 4. 残余风险与假设
""",
}

ID_PATTERNS = {
    "FR": re.compile(r"\bFR-\d{3,}\b"),
    "NFR": re.compile(r"\bNFR-\d{3,}\b"),
    "SCR": re.compile(r"\bSCR-\d{3,}\b"),
    "ADR": re.compile(r"\bADR-\d{3,}\b"),
    "FEAT": re.compile(r"\bFEAT-\d{3,}\b"),
    "DEF": re.compile(r"\bDEF-\d{3,}\b"),
}

TASK_LINE_RE = re.compile(r"^\s*-\s*\[([ xX])\]\s+.*\b(FEAT-\d{3,})\b")
HEADER_ADR_RE = re.compile(r"^#{2,4}\s+(ADR-\d{3,})\b", re.MULTILINE)


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8") if path.exists() else ""


def parse_table_rows(text: str) -> list[list[str]]:
    rows: list[list[str]] = []
    for line in text.splitlines():
        stripped = line.strip()
        if not stripped.startswith("|") or stripped.count("|") < 3:
            continue
        cells = [cell.strip() for cell in stripped.strip("|").split("|")]
        if all(re.fullmatch(r":?-+:?", c) or not c for c in cells):
            continue
        rows.append(cells)
    return rows


def extract_defined_ids(sdlc_dir: Path) -> dict[str, set[str]]:
    srs_rows = parse_table_rows(read_text(sdlc_dir / "srs.md"))
    ui_rows = parse_table_rows(read_text(sdlc_dir / "ui-design.md"))
    arch_text = read_text(sdlc_dir / "architecture.md")
    tasks_text = read_text(sdlc_dir / "tasks.md")
    defects_rows = parse_table_rows(read_text(sdlc_dir / "defects.md"))

    fr_active: set[str] = set()
    fr_must: set[str] = set()
    fr_all: set[str] = set()
    nfr_all: set[str] = set()

    for cells in srs_rows:
        if not cells:
            continue
        first = cells[0]
        if ID_PATTERNS["FR"].fullmatch(first):
            fr_all.add(first)
            row_joined = " ".join(cells).lower()
            is_deprecated = "deprecated" in row_joined or "removed" in row_joined
            if not is_deprecated:
                fr_active.add(first)
                if len(cells) >= 2 and cells[1].strip().lower() == "must":
                    fr_must.add(first)
        elif ID_PATTERNS["NFR"].fullmatch(first):
            nfr_all.add(first)

    scr_all = {
        cells[0]
        for cells in ui_rows
        if cells and ID_PATTERNS["SCR"].fullmatch(cells[0])
    }
    adr_all = set(HEADER_ADR_RE.findall(arch_text))
    feat_all = set(ID_PATTERNS["FEAT"].findall(tasks_text))
    def_all = {
        cells[0]
        for cells in defects_rows
        if cells and ID_PATTERNS["DEF"].fullmatch(cells[0])
    }

    return {
        "FR": fr_all,
        "FR_ACTIVE": fr_active,
        "FR_MUST": fr_must,
        "NFR": nfr_all,
        "SCR": scr_all,
        "ADR": adr_all,
        "FEAT": feat_all,
        "DEF": def_all,
    }


def parse_tasks(tasks_text: str) -> tuple[list[str], list[str]]:
    done: list[str] = []
    todo: list[str] = []
    for line in tasks_text.splitlines():
        m = TASK_LINE_RE.match(line)
        if not m:
            continue
        mark, feat_id = m.group(1), m.group(2)
        if mark.lower() == "x":
            done.append(feat_id)
        else:
            todo.append(feat_id)
    return done, todo


def parse_open_defects(defects_text: str) -> list[tuple[str, str]]:
    open_items: list[tuple[str, str]] = []
    for cells in parse_table_rows(defects_text):
        if len(cells) < 2 or not ID_PATTERNS["DEF"].fullmatch(cells[0]):
            continue
        severity = cells[1].strip()
        status = cells[-1].strip().lower()
        if status in {"open", "reopened", "in progress", "pending"} or "open" in status:
            open_items.append((cells[0], severity))
    return open_items


def cmd_init(root: Path) -> int:
    sdlc_dir = root / "docs" / "sdlc"
    sdlc_dir.mkdir(parents=True, exist_ok=True)
    created: list[str] = []
    skipped: list[str] = []
    for filename, content in SKELETONS.items():
        target = sdlc_dir / filename
        if target.exists():
            skipped.append(filename)
        else:
            target.write_text(content, encoding="utf-8")
            created.append(filename)
    print(f"Initialized {sdlc_dir}")
    if created:
        print("  Created:", ", ".join(created))
    if skipped:
        print("  Skipped (already exists):", ", ".join(skipped))
    return 0


def cmd_status(root: Path) -> int:
    sdlc_dir = root / "docs" / "sdlc"
    if not sdlc_dir.exists():
        print("SDLC status: NOT_INITIALIZED (no docs/sdlc/ directory found)")
        print("Next step: Choose Right-Sizing (S/M/L). For M/L run with --init or create docs/sdlc/srs.md.")
        return 0

    print(f"SDLC status for {root.resolve()}:")
    missing_stage: str | None = None
    ver_text_preview = read_text(sdlc_dir / "verification.md")
    ver_match_preview = re.search(r"\*\*结论\*\*[:：]\s*([A-Z _]+)", ver_text_preview)
    ver_verdict_preview = ver_match_preview.group(1).strip() if ver_match_preview else ""
    for filename, label in STAGES:
        exists = (sdlc_dir / filename).exists()
        if filename == "verification.md":
            is_done = exists and ver_verdict_preview.startswith("PASS")
            mark = "[x]" if is_done else "[ ]"
            suffix = f" ({filename} - {ver_verdict_preview})" if exists and not is_done and ver_verdict_preview else f" ({filename})"
            print(f"  {mark} {label}{suffix}")
        else:
            mark = "[x]" if exists else "[ ]"
            print(f"  {mark} {label} ({filename})")
        if not exists and missing_stage is None and filename != "verification.md":
            missing_stage = f"{label} ({filename})"

    tasks_text = read_text(sdlc_dir / "tasks.md")
    done_feats, todo_feats = parse_tasks(tasks_text)
    print(f"  Tasks: {len(done_feats)} done, {len(todo_feats)} pending")

    defects_text = read_text(sdlc_dir / "defects.md")
    open_defects = parse_open_defects(defects_text)
    blocking = [d for d in open_defects if d[1].lower() in {"blocker", "major"}]
    print(f"  Defects: {len(open_defects)} open ({len(blocking)} Blocker/Major)")

    if missing_stage:
        print(f"Next step: {missing_stage}")
    elif todo_feats:
        print(f"Next step: Phase 4 Coding -> implement {todo_feats[0]}")
    elif blocking:
        ids = ", ".join(d[0] for d in blocking)
        print(f"Next step: Phase 5 Debug Loop -> resolve blocking defects: {ids}")
    elif not (sdlc_dir / "verification.md").exists():
        print("Next step: Phase 5 Verification -> run deterministic & browser checks, write verification.md")
    else:
        ver_text = read_text(sdlc_dir / "verification.md")
        verdict = re.search(r"\*\*结论\*\*[:：]\s*([A-Z _]+)", ver_text)
        verdict_str = verdict.group(1).strip() if verdict else "UNKNOWN"
        print(f"Verification verdict: {verdict_str}")
        if verdict_str.startswith("PASS"):
            print("Next step: Loop complete (ready to deliver).")
        else:
            print("Next step: Phase 5 Verification -> complete checks and update verdict.")
    return 0


def cmd_check(root: Path) -> int:
    sdlc_dir = root / "docs" / "sdlc"
    if not sdlc_dir.exists():
        print("ERROR: docs/sdlc/ does not exist. Nothing to check.", file=sys.stderr)
        return 1

    errors: list[str] = []
    warnings: list[str] = []

    ids = extract_defined_ids(sdlc_dir)
    tasks_text = read_text(sdlc_dir / "tasks.md")
    ui_text = read_text(sdlc_dir / "ui-design.md")
    arch_text = read_text(sdlc_dir / "architecture.md")
    defects_text = read_text(sdlc_dir / "defects.md")
    ver_text = read_text(sdlc_dir / "verification.md")

    # 1. Every Must FR should appear in tasks.md if tasks.md exists
    if (sdlc_dir / "tasks.md").exists():
        referenced_fr_in_tasks = set(ID_PATTERNS["FR"].findall(tasks_text))
        for fr in sorted(ids["FR_MUST"]):
            if fr not in referenced_fr_in_tasks:
                errors.append(f"Orphan Must requirement: {fr} is not referenced in tasks.md")

    # 2. Check dangling references in tasks.md
    if tasks_text:
        for fr in sorted(set(ID_PATTERNS["FR"].findall(tasks_text))):
            if ids["FR"] and fr not in ids["FR"]:
                errors.append(f"Dangling reference in tasks.md: {fr} not defined in srs.md")
        for scr in sorted(set(ID_PATTERNS["SCR"].findall(tasks_text))):
            if ids["SCR"] and scr not in ids["SCR"]:
                errors.append(f"Dangling reference in tasks.md: {scr} not defined in ui-design.md")
        for adr in sorted(set(ID_PATTERNS["ADR"].findall(tasks_text))):
            if ids["ADR"] and adr not in ids["ADR"]:
                errors.append(f"Dangling reference in tasks.md: {adr} not defined in architecture.md")

    # 3. Check dangling FR references in ui-design.md and architecture.md
    for label, text in [("ui-design.md", ui_text), ("architecture.md", arch_text)]:
        if text and ids["FR"]:
            for fr in sorted(set(ID_PATTERNS["FR"].findall(text))):
                if fr not in ids["FR"]:
                    warnings.append(f"Unknown FR reference in {label}: {fr}")

    # 4. If verification claims PASS, disallow Open Blocker/Major defects and unchecked tasks
    verdict_match = re.search(r"\*\*结论\*\*[:：]\s*([A-Z _]+)", ver_text)
    if verdict_match and verdict_match.group(1).strip().startswith("PASS"):
        done_feats, todo_feats = parse_tasks(tasks_text)
        if todo_feats:
            errors.append(f"verification.md says PASS, but tasks remain unchecked: {', '.join(todo_feats)}")
        open_defects = parse_open_defects(defects_text)
        blocking = [d[0] for d in open_defects if d[1].lower() in {"blocker", "major"}]
        if blocking:
            errors.append(f"verification.md says PASS, but Blocker/Major defects are Open: {', '.join(blocking)}")

    if errors:
        print("Traceability check FAILED:")
        for e in errors:
            print(f"  [ERROR] {e}")
    else:
        print("Traceability check PASSED.")

    for w in warnings:
        print(f"  [WARN] {w}")

    return 1 if errors else 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Inspect and validate docs/sdlc/ artifacts.")
    parser.add_argument("--root", default=".", help="Project root directory (default: .)")
    parser.add_argument("--init", action="store_true", help="Create docs/sdlc/ skeleton files")
    parser.add_argument("--check", action="store_true", help="Validate ID traceability and completion gates")
    args = parser.parse_args()

    root = Path(args.root)
    if args.init:
        return cmd_init(root)
    if args.check:
        return cmd_check(root)
    return cmd_status(root)


if __name__ == "__main__":
    raise SystemExit(main())
