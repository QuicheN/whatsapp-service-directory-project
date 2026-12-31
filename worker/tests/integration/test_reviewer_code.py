"""Needs `supabase start`."""

import re
from uuid import uuid4

import pytest

from porchlight import reviewer_code
from porchlight.config import ENV_FILE, load_settings
from porchlight.db import connect


@pytest.fixture
def community():
    community_id = str(uuid4())
    with connect(load_settings()) as connection:
        connection.execute(
            "insert into public.communities (id, name, invite_code_hash, timezone)"
            " values (%s, 'Reviewer code test', '$2a$04$' || repeat('a', 53), 'America/Chicago')",
            (community_id,),
        )
        connection.commit()
        yield community_id
        connection.execute("delete from public.communities where id = %s", (community_id,))


@pytest.fixture
def env_file(tmp_path):
    copy = tmp_path / ".env"
    lines = [x for x in ENV_FILE.read_text().splitlines() if not x.startswith("REVIEWER_CODE")]
    copy.write_text("\n".join(lines) + "\n")
    return copy


def matches(community_id: str, code: str) -> bool:
    with connect(load_settings()) as connection:
        row = connection.execute(
            "select reviewer_code_hash = extensions.crypt(%s, reviewer_code_hash)"
            " from public.communities where id = %s",
            (code, community_id),
        ).fetchone()
    return row[0]


def test_a_code_is_created_once_then_reused(community, env_file, capsys):
    assert reviewer_code.main(env_file, community) == 0
    code = re.search(r"^REVIEWER_CODE=(.+)$", env_file.read_text(), re.M)[1]
    assert matches(community, code)
    assert not matches(community, "WRONG")
    assert code not in capsys.readouterr().out

    assert reviewer_code.main(env_file, community) == 0
    assert env_file.read_text().count(code) == 1
    assert matches(community, code)


def test_a_missing_community_is_reported(env_file, capsys):
    assert reviewer_code.main(env_file, str(uuid4())) == 1
    assert "supabase db reset" in capsys.readouterr().err
