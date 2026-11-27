/**
 * Decap CMS configuration, served at /admin/config.yml.
 * The repository and site address come from environment variables (Vercel fills the
 * VERCEL_* ones automatically), so nothing needs editing by hand.
 */
const status = `{ label: "Claim label", name: status, widget: select, required: false, options: [verified, recollection, reported, interpretation, disputed] }`;
const ids = (label = "Source ids") => `{ label: "${label}", name: sourceIds, widget: list, required: false, field: { label: Id, name: id, widget: string } }`;

const founderFields = `
      - { label: "Slug (URL name)", name: slug, widget: string, pattern: ["^[a-z0-9-]+$", "Lower-case letters, numbers and dashes only"] }
      - { label: "Status", name: status, widget: select, options: [published, in-research], default: published }
      - { label: "Name", name: name, widget: string }
      - { label: "Wall name (short, capitals)", name: wallName, widget: string }
      - { label: "Initials", name: initials, widget: string }
      - { label: "Role", name: role, widget: string, hint: "Accurate: founder, co-founder, executive, investor" }
      - { label: "Companies", name: companies, widget: list, field: { label: Company, name: company, widget: string } }
      - { label: "Industry", name: industry, widget: string }
      - label: "Wall section"
        name: group
        widget: select
        options:
          - { label: "A · Technology & Business Icons", value: A }
          - { label: "B · Rejection, Persistence & Reinvention", value: B }
          - { label: "C · Building Businesses Against the Odds", value: C }
          - { label: "D · Startup Failures, Pivots & Comebacks", value: D }
          - { label: "E · Other Business Journeys", value: E }
      - { label: "Order on the wall", name: order, widget: number, value_type: int, required: false }
      - { label: "Line on the wall", name: descriptor, widget: text }
      - { label: "Lifespan", name: lifespan, widget: string, required: false, hint: "e.g. 1955–2011 or b. 1964" }
      - { label: "Wikipedia article for the portrait", name: wikipedia, widget: string, required: false, hint: "Exact article title. The lead photo is used only if free-licensed." }
      - { label: "Portrait", name: portrait, widget: object, fields: [{ label: "Alt text", name: alt, widget: string }] }
      - { label: "Summary", name: summary, widget: text, required: false }
      - { label: "Failure types", name: failureTypes, widget: list, field: { label: Type, name: type, widget: string } }
      - { label: "Lesson tags", name: lessonTags, widget: list, field: { label: Tag, name: tag, widget: string } }
      - { label: "Research notes", name: researchNotes, widget: list, required: false, field: { label: Note, name: note, widget: text } }
      - { label: "Related founders (slugs)", name: related, widget: list, required: false, field: { label: Slug, name: slug, widget: string } }
      - { label: "Last reviewed", name: lastReviewed, widget: string, required: false }
      - label: "Chapters"
        name: chapters
        widget: list
        summary: "{{fields.number}} · {{fields.headline}}"
        fields:
          - { label: "Slug", name: slug, widget: string }
          - { label: "Number", name: number, widget: string, hint: "01, 02, …" }
          - { label: "Title (e.g. THE FALL)", name: title, widget: string }
          - { label: "Kind", name: kind, widget: select, options: [story, lessons, sources], default: story }
          - { label: "Kicker", name: kicker, widget: string, required: false }
          - { label: "Headline", name: headline, widget: string }
          - { label: "Standfirst", name: dek, widget: text, required: false }
          - { label: "Years", name: years, widget: string, required: false }
          - label: "Sections"
            name: sections
            widget: list
            summary: "{{fields.status}} · {{fields.heading}}"
            fields:
              - { label: "Heading", name: heading, widget: string, required: false }
              - ${status}
              - { label: "Paragraphs", name: paragraphs, widget: list, field: { label: Paragraph, name: paragraph, widget: text } }
              - ${ids()}
          - label: "Fact box"
            name: facts
            widget: list
            required: false
            summary: "{{fields.label}}: {{fields.value}}"
            fields:
              - { label: "Label", name: label, widget: string }
              - { label: "Value", name: value, widget: string }
              - ${status}
              - ${ids()}
          - label: "What went wrong"
            name: breakdown
            widget: object
            required: false
            collapsed: true
            fields:
              - { label: "Situation", name: situation, widget: text, required: false }
              - { label: "Decision", name: decision, widget: text, required: false }
              - { label: "Challenge", name: challenge, widget: text }
              - { label: "Consequence", name: consequence, widget: text }
              - { label: "What came next", name: response, widget: text }
              - ${ids()}
          - label: "The choice"
            name: decision
            widget: object
            required: false
            collapsed: true
            fields:
              - { label: "Question", name: question, widget: text }
              - label: "Options"
                name: options
                widget: list
                fields:
                  - { label: "Option", name: label, widget: string }
                  - { label: "Note", name: note, widget: string, required: false }
                  - { label: "Chosen", name: chosen, widget: boolean, required: false }
              - { label: "Outcome", name: outcome, widget: text }
              - ${status}
              - ${ids()}
          - label: "Quote"
            name: quote
            widget: object
            required: false
            collapsed: true
            fields:
              - { label: "Text (keep it short and exact)", name: text, widget: string }
              - { label: "Speaker", name: speaker, widget: string }
              - { label: "Context", name: context, widget: string }
              - { label: "Source id", name: sourceId, widget: string }
          - label: "Notes (callouts)"
            name: callouts
            widget: list
            required: false
            summary: "{{fields.tone}} · {{fields.title}}"
            fields:
              - { label: "Tone", name: tone, widget: select, options: [note, honesty, disputed] }
              - { label: "Title", name: title, widget: string }
              - { label: "Body", name: body, widget: text }
              - ${ids()}
          - label: "Photo beside the chapter"
            name: photo
            widget: object
            required: false
            collapsed: true
            fields:
              - { label: "Wikimedia Commons file name", name: file, widget: string, hint: "Exact name, e.g. Garage of Steve Jobs.jpg. Used only if free-licensed." }
              - { label: "Alt text", name: alt, widget: string }
              - { label: "Caption (say if the photo is later or illustrative)", name: caption, widget: text }
          - { label: "Show journey", name: showJourney, widget: boolean, required: false }
          - ${ids("Chapter sources")}
      - label: "How they came back"
        name: comeback
        widget: object
        required: false
        fields:
          - { label: "Pronoun", name: pronoun, widget: select, options: [he, she, they] }
          - { label: "Title", name: title, widget: string }
          - { label: "Intro", name: intro, widget: text }
          - label: "Steps"
            name: steps
            widget: list
            summary: "{{fields.title}}"
            fields:
              - { label: "Title", name: title, widget: string }
              - { label: "Body", name: body, widget: text }
              - ${ids()}
      - label: "Lessons"
        name: lessons
        widget: list
        required: false
        summary: "{{fields.title}}"
        fields:
          - { label: "Title", name: title, widget: string }
          - { label: "Body", name: body, widget: text }
          - { label: "Try this", name: practice, widget: text }
      - label: "Sources"
        name: sources
        widget: list
        summary: "{{fields.id}} · {{fields.title}}"
        fields:
          - { label: "Id (used in citations)", name: id, widget: string }
          - { label: "Title", name: title, widget: string }
          - { label: "Author", name: author, widget: string, required: false }
          - { label: "Publisher", name: publisher, widget: string, required: false }
          - { label: "Year", name: year, widget: string, required: false }
          - { label: "Type", name: type, widget: select, options: [book, autobiography, speech, interview, article, documentary, company, archive, press-release] }
          - { label: "Link", name: url, widget: string, required: false }
          - { label: "Note", name: note, widget: text, required: false }
      - label: "Timeline (optional)"
        name: timeline
        widget: list
        required: false
        collapsed: true
        summary: "{{fields.year}} · {{fields.title}}"
        fields:
          - { label: "Year", name: year, widget: string }
          - { label: "Date", name: date, widget: string, required: false }
          - { label: "Title", name: title, widget: string }
          - { label: "Detail", name: detail, widget: text }
          - { label: "Kind", name: kind, widget: select, options: [milestone, setback, decision, context] }
          - ${status}
          - { label: "Chapter slug", name: chapter, widget: string, required: false }
          - ${ids()}
      - label: "Journey (optional)"
        name: journey
        widget: list
        required: false
        collapsed: true
        fields:
          - { label: "Label", name: label, widget: string }
          - { label: "Years", name: years, widget: string }
          - { label: "Kind", name: kind, widget: select, options: [start, venture, job, setback, pivot, success] }
          - { label: "Note", name: note, widget: text }`;

export function cmsConfig(env: Record<string, string | undefined> = process.env): string {
  const repo = env.CMS_GITHUB_REPO || (env.VERCEL_GIT_REPO_OWNER && env.VERCEL_GIT_REPO_SLUG ? `${env.VERCEL_GIT_REPO_OWNER}/${env.VERCEL_GIT_REPO_SLUG}` : "your-github-name/freedom-to-fail");
  const branch = env.CMS_BRANCH || "main";
  const site = (env.NEXT_PUBLIC_SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, "");
  return `# Generated at build time from environment variables. See README → "Editing content (CMS)".
backend:
  name: github
  repo: ${repo}
  branch: ${branch}
  base_url: ${site}
  auth_endpoint: api/auth
  commit_messages:
    create: "Add {{collection}} \\"{{slug}}\\""
    update: "Edit {{collection}} \\"{{slug}}\\""
    delete: "Remove {{collection}} \\"{{slug}}\\""
# Every change becomes a pull request; Vercel builds a preview, and merging publishes it.
publish_mode: editorial_workflow
# "npx decap-server" lets you edit locally without GitHub.
local_backend: true
site_url: ${site}
display_url: ${site}
media_folder: public/uploads
public_folder: /uploads
collections:
  - name: founders
    label: Founders
    label_singular: Founder
    folder: content/founders
    extension: json
    format: json
    create: true
    slug: "{{fields.slug}}"
    identifier_field: name
    summary: "{{name}} · section {{group}}"
    sortable_fields: [name, group, order]
    preview_path: "founders/{{slug}}"
    fields:${founderFields}
  - name: settings
    label: Site settings
    files:
      - name: situations
        label: "Situations (Explore page and quiz)"
        file: content/situations.json
        format: json
        fields:
          - label: Situations
            name: situations
            widget: list
            summary: "{{fields.label}}"
            fields:
              - { label: "Slug", name: slug, widget: string }
              - { label: "Label", name: label, widget: string }
              - { label: "Intro", name: intro, widget: text }
              - label: Picks
                name: picks
                widget: list
                summary: "{{fields.founder}} → {{fields.chapter}}"
                fields:
                  - { label: "Founder", name: founder, widget: relation, collection: founders, search_fields: [name, slug], value_field: slug, display_fields: [name] }
                  - { label: "Chapter slug", name: chapter, widget: string }
                  - { label: "Why it matches", name: why, widget: text }
`;
}
