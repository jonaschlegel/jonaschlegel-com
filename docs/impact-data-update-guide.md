# Impact Data Update Guide

Quarterly checklist for updating `app/data/impact.json`. Recommended schedule: **January 1, April 1, July 1, October 1** (or whenever you have time).

## Before You Start

1. Copy the `current` snapshot into the `history` array (this preserves the previous quarter)
2. Update `lastUpdated` to today's date
3. Update the `date` field in `current` to today's date

## Social Media Platforms

### Instagram (@archaeoink)

- **Where**: [instagram.com/archaeoink](https://www.instagram.com/archaeoink/) → Profile page
- **Collect**: followers, posts count
- **Update**: `current.digitalPresence.platformMetrics` → `instagram-archaeoink`

### Bluesky (@jonaschlegel.com)

- **Where**: [bsky.app/profile/jonaschlegel.com](https://bsky.app/profile/jonaschlegel.com)
- **Collect**: followers, posts count
- **Update**: `current.digitalPresence.platformMetrics` → `bluesky`

### LinkedIn (jona-schlegel)

- **Where**: [linkedin.com/in/jona-schlegel-942879153](https://www.linkedin.com/in/jona-schlegel-942879153/) → Profile analytics
- **Collect**: followers (connections + followers), posts count
- **Update**: `current.digitalPresence.platformMetrics` → `linkedin`

### Mastodon (@archaeoINK@mastodon.social)

- **Where**: [mastodon.social/@archaeoINK](https://mastodon.social/@archaeoINK)
- **Collect**: followers, posts (toots) count
- **Update**: `current.digitalPresence.platformMetrics` → `mastodon`

### Twitter/X (@JonaSchlegel)

- **Where**: [twitter.com/JonaSchlegel](https://twitter.com/JonaSchlegel)
- **Collect**: followers, posts count
- **Update**: `current.digitalPresence.platformMetrics` → `twitter`
- **Note**: Mark as less active if you've migrated to Bluesky

### Behance (jonaschlegel1)

- **Where**: [behance.net/jonaschlegel1](https://www.behance.net/jonaschlegel1) → Stats
- **Collect**: followers, project views
- **Update**: `current.digitalPresence.platformMetrics` → `behance`

### After collecting all social stats

- **Sum all followers** and update `current.digitalPresence.totalFollowers`

---

## Academic Research

### Google Scholar

Update `citationHistory` with annual counts in ascending year order. Include measured zeroes explicitly. Leave missing years out. Check the sum against the lifetime total before publishing.

- **Where**: Your Google Scholar profile → click your name
- **Collect**: h-index, i10-index, total citations, number of publications listed
- **Update**: `current.academic.hIndex`, `current.academic.i10Index`, `current.academic.totalCitations`
- **Note**: Google Scholar typically has the broadest coverage — use this as your primary h-index source

### ResearchGate

- **Where**: Your ResearchGate profile page
- **Collect**: Publications count, reads, citations (may differ from Google Scholar)
- **Note**: Cross-reference but use Google Scholar as primary source for h-index

### ORCID

- **Where**: [orcid.org/0000-0002-4190-9566](https://orcid.org/0000-0002-4190-9566)
- **Collect**: Total works listed
- **Note**: Keep this updated — it's increasingly required by publishers and funders

### Scopus

- **Where**: Your Scopus author profile (search by name or ORCID)
- **Collect**: Documents, citations, h-index (Scopus-specific)
- **Note**: Scopus has narrower coverage than Google Scholar but is more authoritative for peer-reviewed journals

### Other Academic Platforms

- **Web of Science, Academia.edu, Semantic Scholar, SciProfiles, ResearcherID, ImpactStory, scite, Loop**
- Most of these auto-update when you add publications elsewhere
- Check annually that profiles are claimed and linked to your ORCID
- Update URLs in `platforms` array if needed

### Conference Presentations

- **Count manually**: talks, posters, panels you've given at academic conferences this quarter
- **Update**: the CV records in `app/data/cv/publications.json`; conference-related
  record counts are derived from those records, including co-authored credits,
  posters, panels and abstracts. They are not a personal talk count.
- **Update**: `current.academic.totalPublications` from the dated Google Scholar
  snapshot, independently of the CV bibliography.

---

## Science Communication

### Podcast (Things We Threw Away)

- **Where**: Your podcast host (e.g., Substack dashboard, Spotify for Podcasters)
- **Collect**: total episodes published, total downloads (if available), subscriber count
- **Update**: `current.sciComm.podcastEpisodes`, `current.sciComm.podcastDownloads`, `current.sciComm.podcastSubscribers`

### Blog (archaeoINK)

- **Where**: [archaeoink.com](https://www.archaeoink.com/) dashboard / analytics
- **Collect**: total blog posts published, total page views (if tracked)
- **Update**: `current.sciComm.blogPosts`, `current.sciComm.blogViews`

### Newsletter (Kit/ConvertKit)

- **Where**: [app.kit.com](https://app.kit.com) → Subscribers tab
- **Collect**: total subscribers, average open rate
- **Update**: `current.sciComm.newsletterSubscribers`, `current.sciComm.newsletterOpenRate`

### Guest Appearances

- **When**: Whenever you appear on someone else's podcast, panel, webinar, etc.
- **Add to**: `guestAppearances` array with id, title, show, date, url, type
- **Update**: `current.sciComm.guestAppearances` (total count)

---

## Community Building

### PastForwardHub

- **Where**: [pastforwardhub.com](https://pastforwardhub.com) analytics
- **Collect**: registered members, active users
- **Update**: `current.community.communityMembers`

### Events

- **Count manually**: Mapathons, workshops, meetups you've organised
- **Update**: `current.community.eventsOrganized`, `current.community.mapathonParticipants`

### Collaborators

- **Count manually**: People you actively collaborate with on projects
- **Update**: `current.community.collaborators`

### Kickstarter

- **Where**: Your Kickstarter campaign pages
- **Collect**: total backers, amount funded
- **Update**: `current.community.kickstarterBackers`, `current.community.kickstarterFunded`

---

## Creative & Commercial

### Ko-fi (archaeoink)

- **Where**: Your Ko-fi dashboard
- **Collect**: coffees received, posts and active listings separately
- **Note**: the existing `current.creative.supporters` value represents coffees,
  not unique supporters; `productsListed` currently holds Ko-fi posts, not
  verified listings. Do not mix these counts.

### Redbubble (archaeoink)

- **Where**: Your Redbubble shop dashboard
- **Collect**: products listed

### Etsy (archaeoink)

- **Where**: Your Etsy shop dashboard
- **Collect**: active listings

### Behance

- **Collect**: number of projects published
- **Update**: `current.creative.projects`

---

## Open Source & GitHub

### GitHub (jonaschlegel)

- **Where**: [github.com/jonaschlegel](https://github.com/jonaschlegel) → Overview tab
- **Collect**:
  - Public repositories count (top of profile)
  - Total stars across repos (check each repo or use [github-readme-stats](https://github.com/anuraghazra/github-readme-stats))
  - Contribution count (from the green squares graph — "X contributions in the last year")
  - Total forks across repos
- **Update**: `current.openSource.publicRepos`, `current.openSource.stars`, `current.openSource.contributions`, `current.openSource.forks`

---

## Dashboard architecture

The public record list is built on the server by `app/data/impact-records.ts`. It joins the CV bibliography, highlights, employment and education projects, the two writing archives, guest episodes and Instagram challenges. Keep the originals authoritative. The public interface receives a projected record, never raw snapshots or private financial data.

- Add stable IDs once and keep them on subsequent edits. Assign an `eventId` for several roles at one event, `workId` for presentations of the same work, and `relatedIds` for a related abstract or release. Use the same `project` label as the connected project title. Match cross-posts with `alsoPublishedAt`. Do not infer roles from author order.
- Edit `roles`, `credit`, `peerReviewed`, `openAccess`, `organisation`, `topic` and `scholarCitations` only with evidence. Add a source URL or label activity as self-reported. Conference roles, teaching hours and participant instances need separate evidence. Publish only confirmed personal records or an explicit account from Jona. Keep unchecked leads in the audit.
- Use `app/data/cv/highlights.json` for new contributions. For grants include the funder, programme, role, type and status. The Vienna grant is entrepreneurial. Never convert a contributor role, team grant or unsuccessful campaign into personal funding. Keep financial records entirely outside tracked files. Do not put private material into a public CV, even with a visibility flag.
- Record ongoing projects using a start date and Present. Named milestones under a job carry their own dates. Activity charts count a project when it begins. The period selector includes projects spanning any selected year. Undated entries appear under all years only. Multiple roles may span several areas. Never sum them as distinct achievements.
- For a newly published Adventuress issue, record one linked cover under the same project, with its title, publication date, issue URL, role, subject and technique. The existing cover concept and collaboration alone do not prove a published issue.
- Maintain `bibliometrics` snapshots separately by platform. Save the old Scholar values and collection date before replacing current values. Preserve previous social figures in `socialHistory` with the old measurement date. The legacy history contains placeholder zeroes and is excluded. Do not derive annual rates from partial intervals.
- Run `node scripts/impact-github.mjs` to refresh the public PR cache manually. No tokens are used. Only public non-bot results are queried. The dependency-title filter is a heuristic, so review the diff. Names of external owners are not proof of employment. Only authored merged PRs are grouped by merge year. Reviews count distinct PRs, not review actions. Do not import private repositories.
- Use the annual counts and tables for historical analysis. Personal progress version 1.0 is a fixed 2022–2026 trial, not a historical score series. Adjust labels, contribution points and weights centrally in `app/data/impact-model.ts`. Increase the version when changing targets or definitions. Missing evidence is excluded and documented zeroes remain zero. Coverage measures populated indicators. Legacy radar thresholds are unused.
- Set `targets.visible` only for approved public goals. The optional 2027 goals are disabled. Keep personal plans outside tracked files and never use a public environment variable for them.

## Validation

Run `node scripts/impact-audit.mjs` to regenerate the internal report, then `node --test app/data/*.test.mjs`, `pnpm check`, and `env -u NODE_ENV pnpm build`. Check the period and map filters, keyboard chart navigation, data tables, and CV records at phone, tablet and desktop widths. Inspect the production HTML for omitted private fields. Do not publish the audit through the site.
