"""The sample data is public, so it must be invented and hold no codes beyond the demo invite."""

import re
from pathlib import Path

SEED = (Path(__file__).parents[3] / "supabase" / "seed.sql").read_text()


def test_every_phone_number_is_reserved_for_fiction():
    phones = re.findall(r"\+\d{7,15}", SEED)
    assert len(phones) == 5
    assert all(re.fullmatch(r"\+1\d{3}55501\d{2}", phone) for phone in phones)


def test_reviewer_code_is_not_in_the_public_repository():
    code = "\n".join(line for line in SEED.splitlines() if not line.startswith("--"))
    assert "reviewer" not in code


def test_summaries_hold_no_phone_numbers():
    votes = SEED.split("from (values", 1)[1]
    assert not re.search(r"\d{3}[-. ]?\d{4}", votes)
