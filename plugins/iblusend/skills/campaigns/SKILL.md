---
name: campaigns
description: "Read iBluSend campaigns and their results, save a text campaign draft after the person approves it, and get a Power Dialer call list ready. Only the person launches a campaign or starts calling, in the app."
---

# Campaigns

Use this to review campaign results, to prepare a text campaign draft, or to get a Power Dialer call
list ready. You cannot launch, pause or resume a campaign, and you cannot place calls.
A campaign launches only when the person presses Launch in the app. Calls start only when they press
Start in the Power Dialer.

A campaign sends texts. When the person wants to CALL a list (a dialer, call list, call blitz or
call campaign), never make a campaign: use the Power Dialer tools below.

## Access

- These tools work only when the person ticked Campaigns on the Connect screen.
- Reading needs `campaigns:read`. Saving a draft also needs `campaigns:drafts:write`,
  which the person grants only by choosing Read and act.
- If a tool answers `insufficient_scope`, stop. Ask the person to reconnect and tick
  Campaigns on the Connect screen, and to choose Read and act if they want drafts saved.
  Do not retry, do not look for another tool to get around it, and never ask for a key or
  password in chat.
- A connection made earlier keeps exactly what it granted. A new area needs a fresh connection.
- The connection covers one workspace. Leave `workspace_id` out.

## Tools

- `list_campaigns` lists campaigns and results, filtered by `status` or `search`.
- `get_campaign` reads one campaign: message, audience, schedule and results.
- `list_campaign_audiences` lists the contact groups and smart lists a campaign can go to.
- `create_campaign_draft` saves a new draft. It sends nothing.
- `update_campaign_draft` changes a draft. It sends nothing.
- `draft_power_dialer_list` returns a link that opens the Power Dialer with a group or smart
  list picked. It dials nothing and saves nothing.
- `create_contact_list` makes a contact group of up to 250 contacts. `add_to_contact_list`
  adds up to 250 people to one. Neither removes anyone, calls or sends.

## Draft workflow

1. Resolve the audience with `list_campaign_audiences`, or `list_contacts` for tags or
   single contacts. If two audiences could match, ask; do not guess.
2. Use either your own words (`content`) or a saved template (`template_id`), not both.
3. Show the exact name, words or template, audience and schedule, and ask before saving. If the
   person says stop or changes the request, save nothing and show a new version.
4. Call `create_campaign_draft` or `update_campaign_draft` once.
5. Give the person `app_url` and say plainly: this is a draft, nothing was sent, and they
   check it and press Launch in the app. If `app_url` is empty, tell them to open the draft
   from Campaigns in the app.

## Call list workflow

1. Find the list with `list_campaign_audiences`. If the person named contacts instead, make a
   list first with `create_contact_list`, after showing the name and who is on it.
2. Call `draft_power_dialer_list` with exactly one of `group_id` or `segment_id`.
3. Give the person `app_url` and say plainly: nothing was dialed; they check the list, choose
   the calling line and press Start. If `app_url` is empty, tell them to open Power Dialer from
   the calling menu.
4. Read `dial_plan` to them. One Mac line places at most 100 FaceTime calls in any 24 hours.
   That is a calling limit, not an upload limit: splitting a list into smaller lists does not raise it.
   A bigger list runs over more days or on more lines.

## Limits

- `created: false` means the same name and message already exist as a draft. Say so.
- `contact_list_name_taken` names the existing list's `list_id`. Ask whether to add to it.
- `list_workflows_watching` means a live workflow starts when someone enters a smart list, so a
  new group member could start it. The person makes that list in the app.
- Never say calls were placed or scheduled because you made a Power Dialer link.
- `campaign_not_draft` means it was already launched. It cannot change here.
- Never say a campaign was sent, scheduled to send, or launched because you saved a draft.
- Results are as returned. Rates are whole percents of messages sent.
