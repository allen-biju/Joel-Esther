# PROJECT: JOEL & ESTHER — PREMIUM 3D DIGITAL WEDDING INVITATION

## 1. Project Overview

We are developing a premium, interactive digital wedding invitation website for a couple named Joel and Esther.

This is not a conventional digital invitation, static image, or video. The goal is to create an immersive experience that feels like opening and exploring a real, beautifully designed physical wedding invitation.

The website should combine:
- Realistic 3D interactions.
- Premium visual design.
- Smooth animations and transitions.
- Elegant typography and layouts.
- Personalised wedding information.
- Responsive performance across desktop and mobile devices.

The final result should feel sophisticated, visually impressive and professionally designed.

## 2. Current Development Status

The project directory is:

`D:\Joel-Esther`

The project has been initialized using:
- React
- TypeScript
- Vite
- ESLint

The following dependencies have been installed:
- Three.js
- React Three Fiber
- Drei
- GSAP

Two transparent PNG images of the wedding invitation cover are already available. Both have dimensions of 4419 × 6250 pixels.

Expected asset locations:

- `public/assets/cover/left-cover.png`
- `public/assets/cover/right-cover.png`

These images represent the left and right sections of the invitation's front cover.

The project is currently at the initial 3D development stage. The development environment is ready, but the 3D gatefold model has not yet been implemented.

## 3. Main Visual Concept — 3D Gatefold Invitation

The central feature of this project is a realistic 3D gatefold wedding invitation.

The physical structure consists of:

1. A central inner invitation card.
2. A left opening cover panel.
3. A right opening cover panel.

The left and right panels meet at the centre when the invitation is closed.

The existing PNG designs will be used as textures on the corresponding 3D cover panels.

IMPORTANT DESIGN REQUIREMENTS:

- The cover panels must be actual 3D objects, not ordinary HTML elements with CSS rotation.
- Both panels must have independent hinges at their outer vertical edges.
- The panels must have realistic paper thickness and visible edges.
- The front surfaces must preserve the original PNG artwork and transparency.
- The reverse surfaces should have appropriate paper materials.
- The two panels must align accurately when closed.
- Opening movement should eventually resemble a real physical gatefold invitation.
- Shadows, lighting, perspective and material response should contribute to the realism.

We are prioritising a convincing physical appearance over simply creating an animation that looks impressive at first glance.

## 4. Opening Experience

The planned interaction is:

1. Visitor arrives at the closed invitation.
2. The visitor sees the cover design and a decorative seal positioned near the centre.
3. The visitor interacts with the seal.
4. A seal-breaking effect plays.
5. The left cover opens around its outer hinge.
6. The right cover opens around its outer hinge.
7. The inner wedding invitation is revealed.

The opening sequence must be carefully choreographed.

Avoid basic, flat-looking CSS animations. The intention is to create a genuine 3D presentation using actual geometry, perspective, lighting and shadows.

GSAP will be used to coordinate the animation timeline.

The exact animation timings, opening angles, easing and visual effects will be refined during development.

## 5. Additional 3D Asset — Wedding Ring

An important visual asset already available is a 3D wedding ring model in GLB format.

We intend to incorporate this model into the invitation experience.

The ring may be used as:
- A decorative 3D element.
- A visual element in the opening or transition sequence.
- A prominent object within the wedding invitation's interior.

The exact placement and animation will be decided during the relevant development stage.

Technical requirements:
- Load the existing GLB using Three.js/Drei.
- Preserve its original geometry and material appearance wherever possible.
- Allow control over position, rotation and scale.
- Support custom animation and lighting.
- Optimise the model for browser performance.
- Avoid unnecessary re-modelling unless required.

Do not assume the model needs to be recreated in Blender.

## 6. Planned Invitation Content

After the gatefold opens, the visitor should be able to explore the actual wedding invitation website.

Potential sections include:

- Couple introduction.
- Bride and groom names.
- Wedding date.
- Wedding countdown.
- Wedding ceremony details.
- Reception details.
- Venue and Google Maps integration.
- Couple photographs and gallery.
- RSVP functionality.
- Closing message.

These sections should be designed as actual React components rather than being embedded inside a pre-rendered video.

The opening animation and the invitation content should remain separate and independently maintainable.

### Responsive Unfolded Invitation Architecture (Desktop & Mobile)

- **Preserve Existing 3D Opening:** The existing left/right cover panels, independent central seal (`src/assets/cover/seal.png`), seal-breaking effect, and 3D gatefold opening animation are working and must be preserved.
- **Desktop Composition (Three-Panel Card, `1 : 2 : 1` Width Ratio):**
  - The fully unfolded desktop invitation forms one continuous horizontal three-panel wedding card: **Left Panel (25%) : Central Panel (50%) : Right Panel (25%)**, matching the physical dimensions of the gatefold cover (avoid three equal-width panels).
  - Both side panels are genuine content-bearing sections of the invitation (first section on left, main section in centre, final section on right), unified in artwork, borders, colours, lighting, and styling.
  - Scale the complete three-panel composition proportionally across desktop viewports (considering both width and height, with sensible limits) without stretching or distorting individual panels.
- **Post-Opening Scrolling:**
  - Once the 3D opening animation completes, normal document/page scrolling becomes available (prefer page-level scrolling rather than an inner scrollable container inside the card) so the invitation can extend vertically beyond the initial viewport.
  - The inner invitation must never become visible prematurely during the closed state or opening sequence, and transitions from the opened 3D panels should feel physically believable without sudden dimension or position jumps.
- **Mobile Composition (Vertical Three-Part Template):**
  - Mobile must NOT be a scaled-down version of the desktop three-panel layout.
  - Retain a vertical three-part arrangement: a fixed-proportion **Top Section** (artwork), an **Expanding Middle Section** that grows vertically to fit the invitation content (without arbitrary stretching; artwork may repeat/extend or include side decorations), and a fixed-proportion **Bottom Section** (artwork), with natural vertical page scrolling.
- **Shared Data & Content:**
  - Desktop and mobile layouts should share underlying wedding data and content components wherever practical while keeping their visual layouts independent.

## 7. Technology Stack

The intended technology stack is:

Frontend:
- React
- TypeScript
- Vite

3D:
- Three.js
- React Three Fiber
- Drei

Animation:
- GSAP

Styling:
- CSS
- Tailwind CSS may be introduced if beneficial.

3D asset management:
- GLB models
- Optimised image textures
- Blender when advanced geometry or modelling is necessary.

Additional libraries may be introduced when they provide a clear technical benefit, but avoid unnecessary dependencies.

## 8. Visual Quality Standards

The desired aesthetic is premium, elegant and realistic.

Prioritise:

- Physical depth rather than flat visual effects.
- Realistic paper materials.
- Proper lighting and dynamic shadows.
- Natural animation easing.
- Carefully controlled camera perspective.
- High-quality typography.
- Consistent visual hierarchy.
- Refined transitions.
- Attention to small visual details.

Avoid:
- Generic template-like designs.
- Excessive animations.
- Unnecessary visual clutter.
- Cartoonish 3D effects.
- Poorly aligned elements.
- Heavy assets that compromise performance.

## 9. Performance and Responsiveness

The final website must work well on:
- Desktop computers.
- Laptops.
- Tablets.
- Android smartphones.
- iPhones.

Mobile performance is especially important.

Consider:
- Optimised GLB models.
- Compressed textures.
- Lazy loading.
- Efficient rendering.
- Appropriate pixel ratios.
- GPU memory management.
- Reduced-motion alternatives.
- Responsive camera positioning.

Do not sacrifice usability and performance merely to achieve visual effects.

## 10. Development Methodology — Very Important

We will develop this project incrementally.

The project will be divided into separate stages, and implementation instructions will be provided as development progresses.

The current priority is the static 3D gatefold model.

The planned stages are:

- STAGE 1 — Project setup and asset organisation. (Status: Completed.)
- STAGE 2 — Static 3D gatefold construction. (Status: Not started.)
- STAGE 3 — Visual refinement, paper materials, thickness, lighting and shadows.
- STAGE 4 — Gatefold hinge mechanics and opening animation.
- STAGE 5 — Wax seal interaction and breaking effect.
- STAGE 6 — GLB wedding ring integration and animation.
- STAGE 7 — Interior invitation design and content.
- STAGE 8 — Additional interactions, transitions and visual polish.
- STAGE 9 — Responsive optimisation and performance testing.
- STAGE 10 — Final deployment and delivery.

These stages are a development roadmap, not a requirement to implement everything in advance. Their order and scope may change depending on testing and design requirements.

## 11. Instructions for the AI Development Agent

Treat this document as the persistent project context throughout development.

Important working rules:

1. Do not implement anything simply because it is mentioned in this document.
2. Wait for specific implementation instructions before modifying the project.
3. Work on the currently requested development stage only.
4. Do not prematurely implement future stages.
5. Before making substantial modifications, inspect the existing project structure and relevant code.
6. Preserve existing working functionality.
7. Avoid unnecessary file creation, dependencies and architectural complexity.
8. Write clean, reusable and maintainable TypeScript and React code.
9. Explain significant technical decisions and any limitations.
10. Test implementations before considering a stage complete.
11. Do not replace supplied artwork or 3D assets with placeholders unless explicitly requested.
12. When a visual result is incorrect, investigate and fix the underlying geometry, materials, lighting or animation rather than hiding the problem with superficial CSS adjustments.

The user will provide additional design references, assets, requirements and corrections as development progresses.

Be prepared to modify previous implementations when necessary. Design decisions are not permanently fixed and may evolve according to visual testing and project requirements.

## FINAL OBJECTIVE

Create a premium, highly interactive 3D digital wedding invitation that captures the feeling of opening a beautifully crafted physical wedding card while providing the flexibility and functionality of a modern website.

The quality of the final visual experience is more important than rushing through implementation.
