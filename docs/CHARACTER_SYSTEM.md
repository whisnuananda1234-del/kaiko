# KAIKO Pengyou · Step 9

Pengyou are the named learning companions in KAIKO. The [character gallery](/characters) previews each identity and its 12 expressions. Gallery selections only affect the example on that page.

## Confirmed identities

The Company Profile of Bali Mandarin Academy, page 13, describes the characters under “Engaging Learning Characters.” Keep the supplied Roman spellings. Chinese name characters and tones are pending approval.

| Name | Page 13 description | Recognizable artwork |
| --- | --- | --- |
| Qing Qing | cheerful scarf-wearer | Cream bao, blue scarf and brown mittens |
| Ping Ping | persistent robed-leader | White bao, red cape and blue clasp |
| Ming Ming | wise Panda | Panda bao in red patterned clothing and scarf |

The descriptors are source wording. The [profiles](../src/pengyou/profiles.ts) keep the approved descriptors separate from lesson casting, serving as context for live tutor guidance. Teaching styles, responsibilities, named voices and class assignments require approval. Keep the three names and IDs stable. Keep Ming Ming’s garment markings within the artwork.

## Sān Yǒu (三友)

Page 14 of the company profile names three shared educational principles.

- **Openness in Mind** invites new perspectives, cultural diversity and learning beyond familiar boundaries.
- **Discipline in Practice** emphasizes consistency, responsibility and excellence through structured learning and professional conduct.
- **Balance in Character** pairs competence with empathy and ambition with humility to support individual and collective growth.

Present the principles together. Individual character associations are pending approval.

## Source and asset registry

The supplied Step 9 package contains 36 transparent 362 × 362 PNGs. Its [manifest](../src/pengyou/asset-manifest.json) records file names, interaction guidance and review status. The package describes the new pose illustrations as generated derivatives for prototype use pending brand approval. The files in [public/pengyou/poses](../public/pengyou/poses) preserve the supplied PNGs byte for byte. The original reference portraits also remain in the repository.

Resolve character IDs and pose names through the [registry](../src/pengyou/assets.ts) and render them with [Pengyou](../src/components/Pengyou.tsx). The component requests responsive sizes through Next.js and uses contain sizing. Size the whole original canvas inside the layout. Preserve its proportions, transparency, costume, lines and palette. Supply a meaningful alt description when the portrait carries information, or mark it decorative when a nearby label identifies it. Load prominent scene art when the scene opens and let supporting portraits load as needed. Add future poses for all three characters in the registry and package at the same intrinsic size.

## Expression choices

| Interaction | Pose |
| --- | --- |
| Profile or resting state | `happy` |
| Welcome, introduction | `greeting` |
| Vocabulary, menu discovery | `reading` |
| Instructions, requested hint, typed alternative | `explaining` |
| Brief waiting, processing, hint loading | `thinking` |
| Speaking prompt, ordinary partner dialogue | `speaking` |
| Listening prompt, microphone recording, playback review | `listening` |
| Retry and reassurance | `encouraging` |
| Reply needs clarification | `confused` |
| Correct response, completed module or stage | `celebrating` |
| Restaurant and café | `restaurant` |
| Hotel desk and guest requests | `hospitality` |

Use the active learning context to select each expression. Let a purposeful pose change convey action alongside explicit instructions, status and feedback in text.

## Scenario casting

The [venue and partner configuration](../src/pengyou/casting.ts) gives each scenario a default pose and casts a separate identity for the conversation partner. The existing authored guide, coach, tutor and celebration assignments drive the learner-facing cues. When two characters appear, the companion stands apart from the partner. The dialogue caption labels the role, such as “Receptionist,” and identifies the partner when one is pictured. These are scene roles in the curriculum.

In the restaurant, Ming Ming remains the named fellow diner during listening activities. Ping Ping appears as the waiter where that scene needs an actor. The final bill keeps its waiter dialogue and receipt while Ping Ping is available for the authored tutoring role. Lesson feedback uses the assigned tutor’s portrait. TTS voices demonstrate the practice lines and remain separate from named character voices.

See the [design system](DESIGN_SYSTEM.md) for illustration layering, responsive layouts and voice controls.
