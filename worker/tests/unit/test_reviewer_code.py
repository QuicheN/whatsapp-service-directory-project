import re

from porchlight.reviewer_code import add_code_to_env, generate_code


def test_codes_are_long_unique_and_easy_to_type():
    codes = {generate_code() for _ in range(100)}
    assert len(codes) == 100
    assert all(re.fullmatch(r"([2-9A-HJKMNP-Z]{5}-){3}[2-9A-HJKMNP-Z]{5}", code) for code in codes)


def test_code_fills_the_blank_entry_and_keeps_the_rest(tmp_path):
    env = tmp_path / ".env"
    env.write_text("A=1\nREVIEWER_CODE=\n# note\nB=x=y\n")
    env.chmod(0o600)
    add_code_to_env(env, "NEW")
    assert env.read_text() == "A=1\nREVIEWER_CODE=NEW\n# note\nB=x=y\n"
    assert env.stat().st_mode & 0o777 == 0o600


def test_code_is_added_when_the_entry_is_missing(tmp_path):
    env = tmp_path / ".env"
    env.write_text("A=1")
    add_code_to_env(env, "NEW")
    assert env.read_text() == "A=1\nREVIEWER_CODE=NEW\n"
