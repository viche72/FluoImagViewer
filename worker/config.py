from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path


@dataclass
class WorkerConfig:
    job_id: str
    input_dir: Path
    output_dir: Path

    @classmethod
    def from_args(cls, job_id: str, input_dir: str, output_dir: str) -> "WorkerConfig":
        return cls(job_id=job_id, input_dir=Path(input_dir), output_dir=Path(output_dir))
