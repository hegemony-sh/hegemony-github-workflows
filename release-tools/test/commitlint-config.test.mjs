// SPDX-FileCopyrightText: 2026 Rexonix s.r.o.
// SPDX-FileContributor: Jakub Trávník <jakub.travnik@gmail.com>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// commitlint skips Dependabot's own commits, and only those. Dependabot's
// message cannot be wrapped, so ../../commitlint.config.mjs skips it; a message
// that only quotes Dependabot's sign-off, or only borrows its subject, is
// still linted.

import assert from "node:assert/strict";
import { test } from "node:test";

import config from "../../commitlint.config.mjs";

const DEPENDABOT = `chore(deps): Bump astral-sh/setup-uv from 7.3.1 to 10.3.0

Bumps [astral-sh/setup-uv](https://github.com/astral-sh/setup-uv) from 7.3.1 to 10.3.0.
- [Release notes](https://github.com/astral-sh/setup-uv/releases)

---
updated-dependencies:
- dependency-name: astral-sh/setup-uv
  dependency-version: 10.3.0
  dependency-type: direct:production
...

Signed-off-by: dependabot[bot] <support@github.com>
`;

const PERSON = "Signed-off-by: Jane Doe <jane@example.com>";

const ignored = (message) => config.ignores.some((ignore) => ignore(message));

test("a Dependabot commit is skipped", () => {
  assert.equal(ignored(DEPENDABOT), true);
  assert.equal(ignored(DEPENDABOT.replace("chore(deps): Bump", "Bump")), true);
  assert.equal(ignored(DEPENDABOT.replaceAll("\n", "\r\n")), true);
});

test("a commit that only looks like Dependabot's is linted", () => {
  assert.equal(ignored(`fix: pin setup-uv\n\nAs Dependabot wrote:\n\n${DEPENDABOT}\n${PERSON}\n`), false);
  assert.equal(ignored(`${DEPENDABOT.trimEnd()}\n${PERSON}\n`), false);
  assert.equal(ignored(DEPENDABOT.replace("chore(deps): Bump astral-sh/setup-uv", "feat: setup-uv")), false);
  assert.equal(ignored(DEPENDABOT.replace("updated-dependencies:", "dependencies:")), false);
  assert.equal(ignored(DEPENDABOT.replace("\n- dependency-name:", "\n- name:")), false);
  // Git reads trailer names in any case, so a lowercase sign-off is a second one.
  const lines = DEPENDABOT.trimEnd().split("\n");
  lines.splice(-1, 0, PERSON.toLowerCase());
  assert.equal(ignored(`${lines.join("\n")}\n`), false);
});
