"""The core must run without Home Assistant and without Music Assistant."""

from __future__ import annotations

import ast
from pathlib import Path

CORE = Path(__file__).parent.parent / "custom_components" / "cloudless_mixtape" / "core"
MA = CORE.parent / "ma"


def _imports(path: Path) -> set[str]:
    found: set[str] = set()
    for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
        if isinstance(node, ast.Import):
            found.update(alias.name.split(".")[0] for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.level == 0 and node.module:
            found.add(node.module.split(".")[0])
        elif isinstance(node, ast.ImportFrom) and node.level > 1:
            found.add("<parent package>")
    return found


def test_core_imports_only_the_standard_library() -> None:
    import sys

    for path in CORE.glob("*.py"):
        foreign = {name for name in _imports(path) if name not in sys.stdlib_module_names and name != "__future__"}
        assert not foreign, f"{path.name} imports {foreign}"


def test_music_assistant_layer_does_not_import_home_assistant() -> None:
    for path in MA.glob("*.py"):
        assert "homeassistant" not in _imports(path), path.name
