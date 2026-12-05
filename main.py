"""Deliver the locally rendered edition without network or third-party imports."""
import os
from pathlib import Path


def main():
    source = Path(__file__).resolve().with_name("entry.png")
    edition = source.read_bytes()
    if not edition.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("The bundled edition must be a PNG image")
    if len(edition) > 1_048_576:
        raise ValueError("The bundled edition exceeds the competition byte limit")
    output = Path(os.environ.get("MAKEFUN_OUTPUT_DIR", "/output"))
    output.mkdir(parents=True, exist_ok=True, mode=0o755)
    target = output / "entry.png"
    target.write_bytes(edition)
    target.chmod(0o644)


if __name__ == "__main__":
    main()
