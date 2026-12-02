---
name: business-profile
description: Inspect, complete or correct the owner's business profile from the business's own website, public map listing and social pages. Use when the owner asks to review, fill in or update their business profile, business details or business photos, or to arrange, show or hide the cards on their business dashboard.
tools: nod
---

# Business profile

Read the profile first with nod business_profile_get. Note its revision, which fields are empty and which ones the owner wrote.

Look for the business on its own website, its public listing on a maps service and its social pages. Open each page; a search snippet is a lead, not a source.

Propose with nod business_profile_update only what a page states, with that page's url in urls for each field. Name each field in changes and urls as section.field, such as identity.name, location.city or contact.phone. Legal details, such as the legal name, tax ID, legal representative and registered address, always need the page they came from. Never invent or guess a value; leave a field empty when no page states it. Never replace a field the owner wrote without telling them what changes and why.

Add only photos of the business itself, such as its premises, products or team, that its own pages or listing publish. Download each image with the browser into the workspace and add it with nod business_profile_add_photo, with a short caption and the page it came from as sourceUrl. Skip logos of other companies, stock images and photos of people who are not part of the business.

When the owner asks to arrange, show or hide dashboard cards, read the dashboard first with nod business_dashboard_get. Note its revision, the current layout and the catalog. Then propose the whole new layout with nod business_dashboard_update, passing the revision you read and the cards in the order the owner wants, each with size small or wide. Use only ids from the catalog, each once. If the dashboard changed since you read it, read it again before proposing.

When you finish, tell the owner in a few lines what you filled in, what you could not find and what is waiting for their approval.
