# How to post research (for YUSAG members)

Each research post is one text file in the `_posts` folder. GitHub turns it into a page on the website automatically, and it appears on the Research page and in "Latest research" on the home page. No coding needed.

## Write a post on github.com

1. Go to the `yusag-site` repo → open the `_posts` folder → **Add file → Create new file**.
   (Or use the **Write a new post** button at the bottom of the website's Research page. It opens this screen with the template filled in.)
2. Name the file `YEAR-MONTH-DAY-short-title.md`, for example:
   `2026-12-03-fourth-down-decisions.md`
   The date sets the post's date. Use lowercase words joined by dashes.
3. Paste this at the very top and fill it in:

   ```markdown
   ---
   title: "Do Ivy coaches go for it enough on fourth down?"
   author: Ben Kim
   sport: Football
   kind: Article
   summary: "One or two sentences on what you found. This shows on the research cards."
   tags: [Decision-making, Ivy League]
   image: research/images/fourth-down-cover.png
   ---
   ```

   - `kind` can be Article, Paper, Dashboard or Announcement.
   - `image` is optional. Without one, the card gets a drawn cover in YUSAG colors.
   - For several authors: `author: Ben Kim & Simeon Levesque`
4. Write the post below the second `---` line:

   ```markdown
   Opening paragraph...

   ## The data
   We used every fourth down from the 2025 Ivy season...

   ## What we found
   - Coaches went for it 18% of the time
   - The model says 41%

   ![Go rate by field position](research/images/go-rate.png)

   > **Takeaway:** going for it more often inside the opponent's 40 would have added about one win per season.
   ```

5. Scroll down and choose **Create a new branch and start a pull request**, then click **Propose new file → Create pull request**. Another member reviews it and clicks **Merge**. The post goes live about a minute later.

## Images and charts

- Upload images to `research/images/` (**Add file → Upload files**). In your post, refer to them as `research/images/your-file.png`.
- Export charts from Python or R as PNG, about 1600 px wide.
- Interactive charts (Plotly, Datawrapper, Flourish): host the chart there and paste its embed `<iframe …>` code on its own line in the post.

## Formatting cheat sheet

| You type | You get |
|---|---|
| `## Heading` | Section heading |
| `**bold**`, `*italic*` | **bold**, *italic* |
| `[link text](https://…)` | a link |
| `- item` | bullet list |
| `> text` | highlighted quote / takeaway box |
| a table with `\|` columns | a table |

## Editing or removing a post

Open the file in `_posts`, click the pencil icon to edit or the trash icon to delete, then propose the change the same way.

## Before you publish

- Don't use partner teams' data (anything from the team portal) in a public post without their permission. This matters most for high school players.
- Cite your data sources at the end of the post.
