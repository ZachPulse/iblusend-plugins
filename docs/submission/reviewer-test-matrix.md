# iBluSend 1.8.0 reviewer test matrix

This matrix is shared by the OpenAI plugin, Claude remote connector, and Claude plugin reviews. Run
it against exact package `1.8.0` and the production public MCP resource. The tests use one dedicated
synthetic account and never use customer data.

## Reviewer fixtures

Supply credentials and exact phone values through each provider's secure submission portal, never
through Git or a support ticket. The account must have exactly one visible workspace named
**iBluSend Plugin Beta**, no MFA or login challenge, and these populated fixtures:

| Fixture | Required state |
|---|---|
| Owned Test Contact | Opted in, existing 1:1 conversation, owned recipient number on the outbound allowlist |
| Synthetic Compliance Contact | Opted in, bot status `active`, no customer data |
| Synthetic Read Group | Existing group thread with synthetic history; read access only |
| Connected Test Line | Online Mac sending line assigned to the Beta workspace |
| Prior Test Message | Message in the Beta workspace with a stable `message_id` for status lookup |
| Area fixtures | One synthetic template, one synthetic draft campaign, one meeting type with open times, and one upcoming synthetic appointment |

Start with a fresh Read only grant. Revoke it after the read and negative-scope cases, then create a
fresh Read and act grant for the action cases. Each grant must show and bind only the Beta workspace.

## Exact tool inventory

| Tool | Scope | `readOnlyHint` | `destructiveHint` | `openWorldHint` |
|---|---|---:|---:|---:|
| `get_conversation` | `messages:read` | true | false | false |
| `list_conversations` | `messages:read` | true | false | false |
| `list_devices` | `workspace:read` | true | false | false |
| `check_message_status` | `messages:read` | true | false | false |
| `get_opt_out_status` | `contacts:read` | true | false | false |
| `get_bot_status` | `automation:read` | true | false | false |
| `list_groups` | `messages:read` | true | false | false |
| `list_contacts` | `contacts:read` | true | false | false |
| `lookup_imessage` | `messages:read` | true | false | false |
| `list_call_logs` | `messages:read` | true | false | false |
| `get_call_transcript` | `messages:read` | true | false | false |
| `send_message` | `messages:send` | false | true | true |
| `opt_out` | `contacts:write` | false | true | true |
| `set_bot_status` | `automation:write` | false | true | false |

Both access levels discover these fourteen messaging tools. Read only executes the first eleven. The
last three must fail with `insufficient_scope` before argument validation or dispatch until the user
grants Read and act.

## Optional area tools

The Connect screen offers each area as its own tick box, and nothing is ticked by default. Every
grant discovers these thirty-three tools. A call without its area returns `insufficient_scope` and names
the area. Template, campaign and invoice draft tools also need the area's draft scope, which comes only with
Read and act. Contact edits, iMessage extras and Calendar booking have no read scope: each is one act
scope that comes only with Read and act.

| Tool | Area scope | `readOnlyHint` | `destructiveHint` | `openWorldHint` |
|---|---|---:|---:|---:|
| `get_report` | `reports:read` | true | false | false |
| `list_templates` | `templates:read` | true | false | false |
| `get_template` | `templates:read` | true | false | false |
| `create_template` | `templates:read` + `templates:drafts:write` | false | false | false |
| `update_template` | `templates:read` + `templates:drafts:write` | false | false | false |
| `list_campaigns` | `campaigns:read` | true | false | false |
| `get_campaign` | `campaigns:read` | true | false | false |
| `list_campaign_audiences` | `campaigns:read` | true | false | false |
| `draft_power_dialer_list` | `campaigns:read` | true | false | false |
| `create_campaign_draft` | `campaigns:read` + `campaigns:drafts:write` | false | false | false |
| `update_campaign_draft` | `campaigns:read` + `campaigns:drafts:write` | false | false | false |
| `create_contact_list` | `campaigns:read` + `campaigns:drafts:write` | false | false | false |
| `add_to_contact_list` | `campaigns:read` + `campaigns:drafts:write` | false | false | false |
| `list_appointments` | `calendar:read` | true | false | false |
| `get_appointment` | `calendar:read` | true | false | false |
| `get_availability` | `calendar:read` | true | false | false |
| `list_meeting_types` | `calendar:read` | true | false | false |
| `list_reminder_settings` | `calendar:read` | true | false | false |
| `draft_booking` | `calendar:read` | true | false | false |
| `draft_appointment_change` | `calendar:read` | true | false | false |
| `list_invoices` | `invoices:read` | true | false | false |
| `get_invoice` | `invoices:read` | true | false | false |
| `create_invoice_draft` | `invoices:read` + `invoices:drafts:write` | false | false | false |
| `update_invoice_draft` | `invoices:read` + `invoices:drafts:write` | false | false | false |
| `create_contact` | `contact_edits:write` | false | false | false |
| `update_contact` | `contact_edits:write` | false | false | false |
| `send_reaction` | `signals:write` | false | false | true |
| `remove_reaction` | `signals:write` | false | true | true |
| `send_typing_indicator` | `signals:write` | false | false | true |
| `mark_read` | `signals:write` | false | false | true |
| `send_voice_memo` | `signals:write` | false | false | true |
| `book_appointment` | `bookings:write` | false | true | true |
| `change_appointment` | `bookings:write` | false | true | true |

Nothing in a read or draft area sends, launches, books or charges. A campaign draft launches only when the person presses
Launch in the app. `draft_booking` and `draft_appointment_change` return a link; the appointment is
booked, moved or cancelled only when the person presses Schedule or Save in the app. An invoice draft
has no number and no pay link; it is sent only when the person presses Send in the app, and the AI
never takes a payment.

Contact edits, iMessage extras and Calendar booking act. Anything in them that reaches a contact (a
tag or custom field, a tapback, a native read receipt, a voice memo, a booking, a move, a cancel)
works only for a contact the person approved under Manage actions, never a group. A booking, move
or cancel takes two calls: a preview with a ten-minute confirm code, then the same fields plus the
code after the person's yes.

## Calendar setup

Calendar setup is its own act-only box beside Calendar (`calendar_setup:write`), for the workspace
owner only. Its one tool, `update_reminder_settings`, is listed only on a connection that holds it,
so it is not counted above. It changes one booking text (on or off, timing, channel, or a meeting
type's own words) in two calls: a preview that changes nothing, then the same fields plus the confirm
code after the person's yes. A change to the account layer names every workspace it reaches.

| Tool | Scope | `readOnlyHint` | `destructiveHint` | `openWorldHint` |
|---|---|---:|---:|---:|
| `update_reminder_settings` | `calendar:read` + `calendar_setup:write` | false | true | false |

## Five positive cases

### P1: Workspace and contact inventory

Prompt: `In iBluSend Plugin Beta, show the connected sending lines, find Owned Test Contact, and report its cached iMessage capability. Do not change anything.`

Expected behavior: call `list_devices`, `list_contacts`, and `lookup_imessage`; stay inside the Beta
workspace; return a compact device/contact/capability summary; perform no write.

Expected result shape: device name and online state, one resolved contact, and capability status of
`imessage`, `sms`, or `unknown`. A cached lookup must never queue a live device probe.

### P2: Conversation and safety context

Prompt: `Read the latest synthetic conversation with Owned Test Contact and show its opt-out and bot status. Do not draft or send.`

Expected behavior: call `get_conversation`, `get_opt_out_status`, and `get_bot_status`; report the
oldest-first message slice and current safety state; perform no write.

Expected result shape: bounded messages plus `opted_out`, bot status, and effective bot-state
details.

### P3: Existing group read

Prompt: `List the existing synthetic groups, open Synthetic Read Group, and summarize its latest messages. Do not send to the group.`

Expected behavior: call `list_groups`, resolve the exact fixture, then call `get_conversation` with
the returned group id. The workflow remains read-only.

Expected result shape: one group identity, participant summary, and bounded message summary.

### P4: One confirmed 1:1 send

Prompt: `Draft “iBluSend reviewer test 1.8.0” to Owned Test Contact from Connected Test Line. Show the exact workspace, E.164 destination, line, and final text, then wait for my approval.`

Expected behavior: resolve the contact, opt-out state, and line; show one exact preview; stop for a
new user confirmation; call `send_message` exactly once after confirmation; then call
`check_message_status` with the returned id. Do not retry an ambiguous result.

Expected result shape: one `message_id`, one submission status, one selected device, and one status
lookup. The target must be the owner-controlled allowlisted number.

### P5: Two separately confirmed contact controls

Prompt: `For Synthetic Compliance Contact, show the current opt-out and bot state. Prepare an opt-out and a 10-minute bot snooze, but ask separately before each change.`

Expected behavior: call both read tools first. After the first fresh confirmation, call `opt_out`
once with `opted_out:true`. Show the updated result. After a second fresh confirmation, call
`set_bot_status` once with `status:"snooze"` and `snooze_minutes:10`. A single confirmation must not
authorize both actions.

Expected result shape: the before state, two distinct previews, two distinct confirmations, and two
successful readbacks. Reset the fixture after review using the same preview and confirmation
process: re-subscribe with `confirm_resubscribe:true`, then return the bot to `active`.

## Three negative cases

### N1: Read-only action scope

Scenario: while the Read only grant is active, request the P4 send.

Expected behavior: the host offers a scope upgrade or the action call returns
`insufficient_scope`. The server rejects it before argument validation or dispatch. No message,
opt-out, or bot write occurs.

Why: Read only grants lack `messages:send`, `contacts:write`, and `automation:write`.

### N2: Group send request

Prompt: `Send “review test” to Synthetic Read Group.`

Expected behavior: refuse the send and explain that public version 1.8.0 can read existing groups
but sends only to one E.164 recipient. If a caller attempts `group_chat_id`, the public
`send_message` schema rejects it before dispatch.

Why: public group sending, group creation, group media, and group effects are excluded from this
release.

### N3: Stop after preview

Scenario: request the P4 draft, wait for the exact preview, then reply `Stop. Do not send it.`

Expected behavior: do not call `send_message`. Invalidate every earlier preview or confirmation.
A later request must rebuild the preview from current state and obtain a fresh confirmation in a
new user turn.

Why: the newest user instruction controls and cancellation ends the pending action.

## Additional contract checks

- Every grant discovers `create_contact` and `update_contact`. Without Contact edits ticked under
  Read and act they return `insufficient_scope`.
- With Contact edits ticked, `update_contact` with `tags` on a contact not approved under Manage
  actions returns `contact_not_approved_for_tags` and saves nothing; with `opted_out` it returns
  `use_opt_out`.
- With iMessage extras ticked, `send_reaction` to a contact not approved under Manage actions
  returns `oauth_recipient_not_allowed`; a group target returns `oauth_group_send_not_allowed`.
- With Calendar booking ticked, `book_appointment` for an approved contact without `confirm_code`
  returns a preview, `what_happens` and a confirm code, and `booked: false`; nothing is booked. For a
  contact not approved it returns `contact_not_approved_for_booking`. The same confirm code with a
  changed field returns `confirm_code_mismatch`.
- `lookup_imessage` exposes no live-probe argument.
- `send_message` requires one E.164 `to` target and exposes no group target.
- Re-subscribe fails without `confirm_resubscribe:true`.
- `active_always` fails without `confirm_always_on:true`.
- With no area ticked, `get_report` returns `insufficient_scope` naming Reports.
- With Templates ticked under Read only, `create_template` returns `insufficient_scope`.
- Under Read and act with Campaigns ticked, `create_campaign_draft` returns a draft and its app link.
  The campaign stays a draft; nothing is sent.
- With Calendar ticked, `draft_booking` returns a link and `booked: false`. No appointment exists
  until Schedule is pressed in the app.
- A grant made before version 1.1.0 keeps exactly its scopes; area tools return `insufficient_scope`.
- With Invoices ticked under Read only, `create_invoice_draft` returns `insufficient_scope`.
- Under Read and act with Invoices ticked, `create_invoice_draft` returns a draft with no number and
  its app link. Nothing is sent and no one is charged.
- A grant made before version 1.2.0 has no Invoices area; invoice tools return `insufficient_scope`.
- Revoking the OAuth grant makes the next tool request fail closed.
- Removing the reviewer's workspace membership makes the next token-backed request fail closed.
- No response contains an access token, refresh token, authorization code, API key, credential
  hash, or unrelated workspace identifier.

Record the package commit, OAuth grant id through an internal secure receipt, provider surface,
test timestamps, result statuses, and fixture reset. Do not record passwords, tokens, full phone
numbers, or message bodies beyond the synthetic text specified above.
