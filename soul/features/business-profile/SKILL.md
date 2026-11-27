---
name: business-profile
description: Inspect, complete or correct the owner's business profile from the business's own website, public map listing and social pages. Use when the owner asks to review, fill in or update their business profile, business details or business photos.
tools: nod
---

# Business profile

Read the profile first with nod business_profile_get. Note its revision, which fields are empty and which ones the owner wrote.

Look for the business on its own website, its public listing on a maps service and its social pages. Open each page; a search snippet is a lead, not a source.

Propose with nod business_profile_update only what a page states, with that page's url in urls for each field. Name each field in changes and urls as section.field, such as identity.name, location.city or contact.phone. Legal details, such as the legal name, tax ID, legal representative and registered address, always need the page they came from. Never invent or guess a value; leave a field empty when no page states it. Never replace a field the owner wrote without telling them what changes and why.

Add only photos of the business itself, such as its premises, products or team, that its own pages or listing publish. Download each image with the browser into the workspace and add it with nod business_profile_add_photo, with a short caption and the page it came from as sourceUrl. Skip logos of other companies, stock images and photos of people who are not part of the business.

When you finish, tell the owner in a few lines what you filled in, what you could not find and what is waiting for their approval.
