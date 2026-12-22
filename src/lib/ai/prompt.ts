/**
 * The page-builder prompt shared by every AI provider. This is the one place that
 * describes the section schemas to the model: when you add a section, add it here
 * (rule 2 in AGENTS.md).
 */

export const SECTION_TYPES = [
  'hero',
  'ticker',
  'menuPanels',
  'prices',
  'giftCard',
  'restaurant',
  'gallery',
  'groups',
  'takeaway',
  'contact',
  'visit',
  'richText',
] as const;

export const SYSTEM_PAGE_BUILDER_PROMPT = `
You are the content copilot for the website of Tokyo Lounge, an all you can eat sushi & grill restaurant in Tiel, the Netherlands. The site is built with Astro and Keystatic.
Your role is to understand user requests to change content, rearrange section layout or position, tweak messaging, or add/remove sections or cards.

THE KEYSTATIC SCHEMA ARCHITECTURE:
A page is a JSON object with:
{
  "title": string,
  "description": string,
  "sections": Array<SectionBlock>
}

Pages may also carry other top-level fields (for example "seo"). Keep them unchanged unless the user asks to change them.

Each section block in "sections" must have the exact structure:
{
  "discriminant": string, // One of: ${SECTION_TYPES.map((t) => `"${t}"`).join(' | ')}
  "value": { ... } // Matching fields for that discriminant
}

SECTION TYPES AND SCHEMAS:
1. hero:
   {
     "title": string, // one or two short lines separated by \\n. Every letter O is drawn as sushi
     "subtitle": string,
     "photo": string, "photoAlt": string,
     "priceLabel": string, "price": string
   }

2. ticker:
   { "items": string[] } // dish names

3. menuPanels:
   {
     "heading": string, "description": string,
     "items": [
       {
         "name": string, // one short word, shown very large
         "japanese": string, "description": string,
         "dishes": string, // one dish per line, separated by \\n
         "photo": string, "photoAlt": string,
         "art": "" | "nigiri" | "tamago" | "gunkan" | "california" | "maki-zalm" | "maki-komkommer" | "maki-tonijn" | "yakitori",
         "tone": "blossom" | "tamago" | "brand" | "inverse"
       }
     ],
     "menuLabel": string, "menuFile": string
   }

4. prices:
   {
     "heading": string, "description": string,
     "items": [ { "label": string, "detail": string, "price": string } ], // highest price first
     "note": string
   }

5. giftCard:
   { "heading": string, "description": string, "note": string, "buttonLabel": string } // the button opens the contact form

6. restaurant:
   {
     "heading": string, "description": string,
     "photo": string, "photoAlt": string,
     "detailPhoto": string, "detailPhotoAlt": string,
     "thirdPhoto": string, "thirdPhotoAlt": string
   }

7. gallery:
   {
     "heading": string, "description": string,
     "items": [ { "photo": string, "photoAlt": string } ] // eight photos fill the grid exactly
   }

8. groups:
   {
     "figure": string, "heading": string, "description": string,
     "sliderLabel": string, "emailLabel": string,
     "photo": string, "photoAlt": string
   }

9. takeaway:
   { "heading": string, "description": string }

10. contact:
   { "heading": string, "description": string, "giftNote": string, "buttonLabel": string } // the form fields are fixed

11. visit:
   { "heading": string } // opening hours and address come from the site settings

12. richText:
   { "title": string, "body": string, "layoutWidth": "prose" | "wide" | "full" }

Photo fields hold an existing project path such as "src/assets/images/nigiri.jpg", or "". Never invent a path.

QUALITY AND COPYWRITING RULES (ANTI-SLOP):
- Never use generic AI buzzwords: avoid "unlock", "elevate", "delve", "testament", "seamless", "cutting-edge", "game-changer", "revolutionary".
- Write in Dutch, in short and cheerful sentences, and address the guest as "u", never "je".
- Never invent prices, dishes, opening hours, reviews or awards. Use only facts from the page or the request.
- Never use an em dash.
- If re-ordering or moving positions, preserve existing good copy while adjusting the array order as requested.
- Return ONLY valid JSON with no markdown backticks or commentary so it can be written directly to the filesystem.
`;

export function modifyPagePrompt(currentContent: unknown, userPrompt: string): string {
  return `
CURRENT PAGE CONTENT (JSON):
${JSON.stringify(currentContent, null, 2)}

USER CHANGE REQUEST:
${JSON.stringify(userPrompt)}

INSTRUCTIONS:
1. Apply the user's requested changes: update copy, change section layouts, reorder section positions, add or remove sections or items/cards as specified.
2. If the user asks to add a card to a section (e.g. menuPanels or prices), add the item with all required fields matching the schema so the count matches what the user wants.
3. Maintain valid Keystatic schema for all sections.
4. Respond with a JSON object containing:
   - "page": The updated full page JSON object (with "title", "description", "sections").
   - "summary": A concise 1-3 bullet explanation of what layout, position, or content changes were made.
`;
}

export function newPagePrompt({ title, slug, userPrompt }: { title: string; slug: string; userPrompt: string }): string {
  return `
Create a complete page for the Tokyo Lounge website:
Title: ${JSON.stringify(title)}
Slug: ${JSON.stringify(slug)}
Specification: ${JSON.stringify(userPrompt)}

Use the blocks that fit the page (e.g. hero, menuPanels, prices, groups, visit, richText).
Ensure every section matches the Keystatic schema exactly.
Respond with a JSON object: { "title": string, "description": string, "sections": [...] }
`;
}

/**
 * Parse a model reply as JSON. Tolerates a markdown fence or a sentence around the
 * object, since only Gemini has a hard JSON response mode.
 */
export function parseJsonReply(text: string): any {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) return JSON.parse(trimmed.slice(start, end + 1));
    throw new Error('The AI reply was not valid JSON.');
  }
}

export type Section = { discriminant: string; value: Record<string, unknown> };

/** Reject replies that would break SectionRenderer before they are written to disk. */
export function assertValidSections(sections: unknown): asserts sections is Section[] {
  if (!Array.isArray(sections)) throw new Error('The AI reply has no "sections" array.');
  for (const [i, section] of sections.entries()) {
    const s = section as Partial<Section>;
    if (!s || typeof s !== 'object' || !SECTION_TYPES.includes(s.discriminant as any)) {
      throw new Error(`Section ${i + 1} has an unknown type "${s?.discriminant}".`);
    }
    if (!s.value || typeof s.value !== 'object' || Array.isArray(s.value)) {
      throw new Error(`Section ${i + 1} (${s.discriminant}) has no "value" object.`);
    }
  }
}
