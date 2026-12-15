# Taste loop

A keep / remove review of live UI components, in rounds, that converges on one person's taste. Run it with the
`taste-loop` skill (`.claude/skills/taste-loop/SKILL.md`): read that before touching `app/rounds/` or `taste/`.

- When someone pastes a link with `?ui=`, it's a taste loop Send: run `node tools/votes.mjs "<link>" --save` first.
- Several `?ui=` links with `&who=` names (or a GitHub issue of them) = a team round: run
  `node tools/team.mjs "<link>" "<link>" …` (or `--issue owner/repo#N`) and follow "Team rounds" in the skill.
- "Let's do some backgrounds" / "a bunch of order tickets" / "just motion" = a focused loop: follow "Focused loops"
  in the skill (`reference/focus.md`, starters in `.claude/skills/taste-loop/starters/`).
- `taste/profile.md → Decisions` are standing calls. Never ask one again, never break one. A focus's own calls are
  in `taste/focus/<name>.md`.
- Round and item ids are permanent. Append, never renumber, never delete a round.
- Items use ground variables only (see `app/grounds.css`).

Origin: this kit grew out of the UI review on kyledonmoyer.com (24 rounds, 450+ components), made generic.
`examples/example-profile.md` is a fictional worked example. MIT licensed (`LICENSE`).
