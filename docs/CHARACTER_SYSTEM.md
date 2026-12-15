# KAIKO Pengyou

Pengyou are personal learning companions intended for future classes. [Preview the three profiles](http://127.0.0.1:3000/characters). Choosing a name only changes this preview. No class or learner receives an assignment.

## Confirmed identities

Source — Company Profile of Bali Mandarin Academy, page 13, “Engaging Learning Characters.” The descriptions below retain the profile’s wording. The right column identifies the separately supplied PNGs by visible features.

| Name | Page 13 description | Original artwork |
| --- | --- | --- |
| Qing Qing | cheerful scarf-wearer | qingqing.png · blue scarf and raised brown mitten |
| Ping Ping | persistent robed-leader | pingping (2).png · red cape and blue clasp |
| Ming Ming | wise Panda | mingming.png · panda in a red patterned sweater and scarf |

The PDF shows alternate poses. Use the three supplied files in public/pengyou, where the copy of pingping (2).png is named pingping.png. “Robed-leader” is the source’s description. It confers no instructional authority or class leadership in KAIKO. Keep the supplied Roman spellings. Chinese name characters and name tones are pending approval.

## Sān Yǒu (三友)

Source — page 14, “BAMA Culture.” These three principles describe a shared educational philosophy.

- **Openness in Mind** invites new perspectives, cultural diversity and learning beyond familiar boundaries.
- **Discipline in Practice** emphasizes consistency, responsibility and excellence through structured learning and professional conduct.
- **Balance in Character** pairs competence with empathy and ambition with humility to support individual and collective growth.

Neither page establishes a one-to-one pairing between the values and the characters. Any individual association is pending approval. The principles remain visible together when the selected portrait changes.

## Profile contract

[Profiles](../src/pengyou/profiles.ts) separate stable IDs, names, confirmed personality descriptors and artwork from future configuration. Only use approved values. A null field means pending approval.

| Field | Status across all three profiles |
| --- | --- |
| personality | Confirmed at the single-trait level shown above. More detailed personas are pending approval. |
| teachingStyle | Pending approval |
| voice | Distinct voices are mentioned on page 13. Delivery, wording, audio and voice selection are pending approval. |
| learningResponsibilities | Pending approval |
| aiInstructionKey | Pending approval. Future key for server-side instructions. Keep actual prompts outside public profile data. |
| classAssignments | Empty. Future records pair a class ID with a Pengyou ID after approval. |

The live tutor receives the confirmed descriptor as context. The shared tutoring instructions stay separate from the profile. The gallery starts with Qing Qing for display only. A missing assignment has no default character.

## Appearance and product voice

[Pengyou](../src/components/Pengyou.tsx) takes a profile and optional compact flag. Render one uncropped original at a time, preserving aspect ratio, costume, markings and color. Use white in the identity catalog. The Step 4 dashboard can display the same files over colored scenes with CSS silhouettes. Keep Ming Ming’s existing garment markings within the illustration. Never extract them as a KAIKO brand asset.

The Step 4 dashboard places Qing Qing at the hotel, Ping Ping in the streak and completion states, and Ming Ming in the café roleplay. These are temporary demo placements. The class assignment registry stays empty. The optional poses map supports welcome, encourage, celebrate, listen and retry. Without approved variant files, each request uses the original pose.

Use the portrait when introducing a companion. In a learning context, place a small image beside a name and keep the language material prominent. The 朋友 vocabulary example is a shared layout fixture. It assigns no lesson, dialogue, teaching role or responsibility.

Use clear, respectful KAIKO interface copy. Avoid attributing claims, greetings or feedback to a Pengyou until scripts are approved. See the [design system](DESIGN_SYSTEM.md) for visual and writing guidance.

## Step 6 restaurant prototype

The [sample](../src/content/restaurant.ts) configures Qing Qing for guidance, Ming Ming as a fellow diner and Ping Ping for completion. A separate cartoon waiter greets the guests, takes the order and brings the bill. The roles and lines are temporary examples pending teacher validation. None establishes an official personality, voice, philosophical association or class assignment.

Pose keys support happy, thinking, encourage, confused, celebrate and listen alongside welcome and retry. Keep the supplied artwork as the fallback until approved expressions arrive. The speech clips demonstrate Mandarin and do not represent approved Pengyou voices.

In Step 7, live hints use the current scene companion. Ping Ping provides guidance for the closing thank-you through a lesson-level tutor override. The server uses the configured ID, name, identity and confirmed trait. Generated examples remain unreviewed. No class, named voice or new personality is assigned.

## Step 8 curriculum

The [new module files](../data/curriculum) configure a guide and coach. The lesson player uses the existing companions in introductions, contextual hints, speech preparation and exercise feedback. Ping Ping appears at completion. Scenario conversation partners remain roles such as friend, clerk, customer or guest. These placements are temporary lesson configuration and do not assign a class, official personality, philosophy or voice.
