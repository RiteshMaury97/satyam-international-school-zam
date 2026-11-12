# Social Wall manual checks

- Add Instagram post and reel URLs; confirm normalization, draft visibility, and thumbnail fallback.
- Add Facebook post, video, page post, and `fb.watch` links; confirm the dialog fallback works when an embed is blocked.
- Add YouTube video and Shorts links; confirm the no-cookie player opens only after selecting a card.
- Add X/Twitter, LinkedIn, and Other HTTPS links; confirm external links open with `noopener noreferrer`.
- Try `javascript:`, `data:`, plain HTTP, credential-bearing URLs, custom ports, duplicate links, and malformed URLs; confirm each is rejected where applicable.
- Confirm drafts and archived posts are absent from `/social`; publish a post and confirm it appears after revalidation.
- Set publish/unpublish times and check both the page and direct Firestore client access at each boundary.
- Pin several posts and adjust `sortOrder`; confirm pinned posts sort first.
- Delete a post with an ImageKit file ID and confirm the post and thumbnail are removed.
- Sign in with a user lacking each social permission and confirm the corresponding API action is denied.
- Check keyboard navigation, Escape-to-close, focus return, mobile widths, blocked embeds, empty state, and Lighthouse after third-party embeds have not been opened.
