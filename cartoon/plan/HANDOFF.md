# Start here (new session)
Read this, then viral-playbook.md (all rules), then competitors.md if researching.
- Creator is on Eastern time (UTC-5 in Dec). All posting times in Eastern; 3:00 PM ET = 20:00 UTC.
- Channel: CoinFlipMind, geography countryballs + roasting globe host. Goal: YPP by Jan 31 2027 via long-form (4,000 h).
- Work on branch claude/ai-cartoon-prompts-j2a3f8, code in cartoon/ (Remotion 4). Latest engine: src/geo/GeoEp3.tsx (long), GeoShort5.tsx (Short), MapFlags.tsx (flags).
- Render: rm -rf build && npm run -s bundle; npx remotion render build <Comp> out/geo/x.mp4 --concurrency=4 --crf=18
  --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
- Voice: Chatterbox, plan/tools/voice_chatterbox.py (0.7, 0.4), clean + check with two Whisper models (/opt/cfm/wh). Installed by the environment setup script.
- Post YouTube: vidIQ video_upload (public URL) -> social_post_draft_create -> social_post_publish. Channel UCFwgg1yiBa7a4DuOCaDBoeg. 3 uploads/day.
- Post Instagram (Shorts only, never long-forms): Windsor execute_action create_video_post, account 17841462071478208.
- Public video URLs: push to repo foges11/Videos- (raw.githubusercontent.com/foges11/Videos-/main/<file>, max 100 MB).
- Dashboard: https://claude.ai/artifact/1eecV8FvECv2MPXaLrSigY (ArtifactData). Update it whenever the creator reports something.
- Posted: GTA 6 hours Short t1cAkz8BtOg (IG 18152273884562879, Dec 1 4:15 PM ET; data in gta-short-data.md, src/geo/GeoShort7.tsx), Day 4 Short DhFhJbpA1Wc (IG 18133319233869472, Dec 1 19:30 UTC; 46 deleted, 54 left, Day 5 = 30 most-voted go -> 24 left), Day 3 Short 07W9WOSYMhc, Elon long-form cQyjyQJcHnQ, Landlocked Short GStpx2wzoC8 (IG 18133244329873882). ~829 subs Dec 1.
- Scheduled tasks: Series producer + Comment manager PAUSED (save usage). Daily report M/W/F, Research scout Thu, Retention review Sun.
- Rules: no emojis in titles; titles end "| Countryballs"; never copy a topic; triple check; short replies; low usage.
- Day N workflow (Day 4 = src/geo/GeoShort6.tsx): count votes free via Windsor (youtube comment_text filtered by comment_video_id;
  instagram comment_text by media_id), skip save/don't/keep comments, ties at the cutoff survive. VO: Chatterbox, then
  plan/tools/words.py (HF_HUB_DISABLE_XET=1, small.en + base.en) -> src/geo/shortN-words.json. SFX: python3 plan/tools/make_sfx.py public/geo/sfx.
- vidIQ credits: 4 left until Dec 16 (analytics blocked; uploads/drafts/publish are free). Windsor read history = last 30 days.
- Videos- repo: this session pushes to branch claude/channel-ops-playbook-499que; raw URL uses that branch name instead of main.
- Dec 1: creator ENDED the "Which Country Gets Deleted" daily series after Day 4 ("it calmed down": Day 1 71K, Day 2 37K, Day 3 14K views). Calendar Day 5-10 rows marked dropped.
- Satellite look (creator asked for "high quality vids like this"): src/geo/SatLook.tsx test + plan/tools/make_sat.py (world.json is ROBINSON, not Miller). Not used in a posted video yet.
- Dec 2: YOUTUBE CHANNEL SUSPENDED for "Spam, deceptive practices and scams". Creator is appealing (honest draft given). NO YouTube uploads,
  no new channel (circumvention). Likely triggers: 5+ uploads/day via vidIQ, same-topic GTA doubles, abrupt topic switch, long tag lists.
  If reinstated: max 1 upload/day, no same-topic doubles, short relevant tags, tick "altered or synthetic content". 9 AM check reminder cancelled.
