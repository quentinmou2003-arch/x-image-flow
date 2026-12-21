# Collector experiment

This is a separately packaged trial edition. Keep the stable extension/ sources
and the original outputs/x-image-flow folder at their stable version while working
on this lab. User explicitly requested trying a special version separately.

Use manifest version 2.4.0.29 and version_name 2.4.0-lab.29 for this iteration.
Publish its versioned ZIP as a GitHub prerelease; do not mark it latest.
The stable Release remains v2.3.22. Keep local IndexedDB data out of Git.

When X changes its page markup, verify the complete card in Chromium before
packaging. Run `node tests/collector-x-dom.browser.cjs` from the repository root
with Playwright installed or `XIF_PLAYWRIGHT` pointing to the installed module.
Check photo count and order, author and profile link, original post and quote
ownership, like/unlike and bookmark states, and counts. Include both existing
DOM markers and the current X markup. Include a card whose original post has
scrolled out of the X timeline and verify the action stays in the gallery. Check that likes, bookmarks and video never create a tab or navigate automatically.
Verify that a delayed timeline update cannot erase a confirmed reaction. For
video changes, check delayed source recovery on the current page and actual local
fixture playback by setting `XIF_TEST_VIDEO` to the test MP4 path.
Verify actual logged-in X when available,
and report mock and live results separately. Do not treat visible photos alone
as a passing compatibility check.

Run node tests/verify-collector.cjs with XIF_TEST_VIDEO and XIF_PLAYWRIGHT before packaging. It requires actual local MP4 playback. XIF_TEST_EXTENSION may select the configured installation for a second pass.
