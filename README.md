# מתמטיקה בדידה — מערכי הרצאה (Discrete-Mathematics-Ramat-Gan-Fall-2026)

Hebrew (RTL) interactive lecture notes for the Discrete Mathematics course at the Ramat Gan Academic College, built as a **Quarto book** with small browser games next to the prose. Planning documents live in `../Resources/`.

## Source

- `index.qmd`: front page (course details, how to read the notes, topic list, sources).
- `01-logic.qmd`: chapter 1, all of logic (lecture 1): propositions, connectives, truth tables, implication, equivalence and De Morgan, propositional calculus, deduction rules, knights and knaves.
- `02-sets.qmd`: chapter 2, sets and quantifiers, set operations, power sets and proofs.
- `03-relations.qmd`: chapter 3, nine main sections: ordered pairs/products; relations between sets with arrow and matrix representations; relations on a set; properties of relations (reflexive, symmetric, transitive, antisymmetric as subsections); identity/equality; partial orders; Hasse diagrams; equivalence; classes/quotients. The current teaching order and dependency map are tracked in `../Resources/Chapter_3_Structure.md`.
- Each numbered section ends with independent practice under `### תרגילים`. In the revised Chapter 3, teaching self-checks, worked questions and activities stay beside their concepts; they are distinct from end-section practice. Place mixed exercises after their last prerequisite.
- `_quarto.yml`: book config (HTML only for now). `_styles.html`: shared CSS and the small page scripts (T/F quizzes, iframe auto-height). `theorem-numbering.lua`: the numbered-box filter, copied from the Ariel notes, with `.thmgame` (משחק) and `.thmchk` (בדיקה עצמית) added.
- `games/<name>/`: one folder per game, each a standalone page (`index.html`, `game.js`, `levels.js`, `game.css`).
- `games/shared/`: `shell.js` + `shell.css` (the frame every game shares), `logic.js` (formula parser, evaluation, truth tables), `sprites.js` (the characters and icons as SVG), `sprites/` (the same pictures as files, used by the book's CSS), `autosize.js` (iframe height).

## Repository and site

- Source: <https://github.com/yuval-khachatryan/Discrete-Mathematics-Ramat-Gan-Fall-2026> (`main`)
- Site: <https://yuval-khachatryan.github.io/Discrete-Mathematics-Ramat-Gan-Fall-2026/>, published with `quarto publish gh-pages` (see `../Resources/Publishing_GitHub_Pages.md`)

## Build

```bash
npm install                 # once: esbuild (game bundles) + playwright-core (browser checks)
quarto preview              # live local preview
quarto render               # HTML book into _book/ (runs tools/build-games.mjs first)
npm test                    # node --test tests/  (game checkers, level data, bundles up to date)
node tools/build-games.mjs     # rebuild the game bundles by hand
node tools/build-sprites.mjs   # after editing games/shared/sprites.js
node tools/draw-mitzi.mjs      # the Mitzi caricatures in §1.3 (images/mitzi-*.svg)
```

**Game bundles.** The games are written as ES modules (`games/<name>/game.js` importing `../shared/*.js`). Browsers refuse to load module scripts from a page opened from disk (`file://`), so each `index.html` instead loads `game.bundle.js`: the same code bundled by esbuild into one classic script. `quarto render` rebuilds the bundles as a pre-render step, and `npm test` fails if one is stale. Never edit a `game.bundle.js` by hand. As a result, the rendered book works when opened straight from `_book/index.html`. Opened from disk, only Quarto's own extras (search, TOC highlighting) are missing, because those are Quarto's module scripts. With `quarto preview` or on the web, everything works.

Browser checks use the locally installed Google Chrome through `playwright-core` (dev-only):

```bash
node tests/shot.mjs "<url>" out.png --w 390 --full --click "<selector>"   # screenshot + console/404 report
node tests/sections.mjs "<chapter url>" <outdir> sec-negation sec-or      # one PNG per section
```

## Games

Each game calls `startGame({id, title, levels, mount})` from `games/shared/shell.js`. The header comment there documents the contract. The shell owns the level picker, the בדיקה / רמז / איפוס / פתרון / לשלב הבא buttons, feedback, three-step hints, the debrief and saved progress (`localStorage`, namespaced `dm:<game>:v1`). URL parameters:

| parameter | effect |
|---|---|
| `?level=<id>` | start at that level (with `embed=1` and no `levels`: show only that level) |
| `?levels=a,b,c` | only these levels, in this order |
| `?embed=1` | compact mode for an iframe in a chapter |
| `?present=1` | large controls for the projector |

Embedding in a chapter:

```markdown
:::: {#box-game-and .thmgame title="שני מגעים בטור"}
```{=html}
<iframe class="widget-frame" src="games/circuit/index.html?level=and-predict&embed=1" loading="lazy" title="…"></iframe>
```
::::
```

| game | folder | levels (ids) |
|---|---|---|
| תנו ירוק! (switch circuits: lamp, two-way switch, full red/green signal) | `games/circuit/` | single, not, and-predict, or-predict, xor-stairs, explore, locked, fill, never, always, dm-robot, dm-and, dm-or, full-and, full-or, implies, converse, contrapositive |
| דוכן הפלאפל (three mathematicians at a falafel stand; ∧ / ∨) | `games/barman/` | classic, no-early, after-no, anyone, anyone-serve, design |
| מי עובר בשער? (knights and knaves) | `games/gate/` | both-knights, both-knaves, or-knave, at-least-one, three, impossible, ambiguous, if-knight, if-batya, exactly-one |
| הבלש של הקפטריה (deduction rules) | `games/detective/` | mp, mt, hs, judge, chain, culprit |
| מצאו עד (quantifiers) | `games/witness/` | witness, counter, check-all, nobody, negation, order |

Compare levels (`dm-*`, `converse`, `contrapositive`): the robot claims two circuits always agree, and you refute the claim with one row or confirm it by checking every row. `logic.js` also knows ⊕ (exclusive or, typed `^`).

Every level file is checked by a test in `tests/` (solvable when it says so, advertised number of solutions, and so on). Run `npm test` after editing levels.

## Interactive exercises in the chapters

These are lecture notes, so no exercise shows its whole solution at once. `games/shared/book.js` (bundled to `book.bundle.js`, loaded on every page by `_styles.html`) turns plain fenced divs into widgets. Without JavaScript everything stays visible.

```markdown
::::: {.solve}            step-by-step solution: hints one at a time, then the steps one at a time
::: hint
…
:::
::: step
…
:::
:::::

:::: {.ttq vars="A,B" cols="A | B; !(A | B)"}     truth table to fill in: check, a hint for one cell,
::: after                                         the solution column by column
shown once the table is right
:::
::::

:::: {.fq answer="A & !B" vars="A,B,C"}           formula answer, checked by logical equivalence;
prompt                                            a wrong answer gets the row where it differs
::: hint
…
:::
::: explain
…
:::
::::
```

A `<div class="tf-quiz">` can contain `<div class="tf-why">…</div>`, which appears once the reader has answered. Add `tf-explained` to the quiz when its explanation should be visible from the start, as in the introductory proposition examples. Raw HTML is not processed by Pandoc, so write math there as `\(…\)`. `tests/chapter01.test.mjs` parses every `cols=` and `answer=` formula in the chapter, and checks the chapter's claims by brute force.

## Writing, organization and proofreading

These rules are mandatory for new writing and every passage being proofread. They supersede conflicting advice in historical review documents. Maintain this guide by revising the relevant section; consolidate overlapping rules rather than appending another exception or duplicate.

### Logical order and purpose

- Put prerequisites before their uses. Check dependencies between paragraphs, definitions, results, examples, hints and solutions. After moving material, check what depends on it.
- Every section, paragraph and sentence must have a clear purpose at its location. Remove or combine repetition that adds no explanation or useful distinction.
- Name headings after the mathematical concept or task they cover: for example, “מכפלה קרטזית”. Avoid poetic, suggestive or indirect titles in sections and teaching boxes.
- Name the specific set, sequence, relation or other object. Prefer a precise formula to vague wording when it clarifies the meaning. When comparing objects or illustrating different points, make the distinctions visible with separate paragraphs, labelled parts, lists or displayed formulas. Do not pack several cases into a dense paragraph or refer to them only as “the first” and “the second”; identify the actual object or formula.
- Make each example, self-check, exercise and activity understandable on its own, assuming the mathematical prerequisites but not memory of earlier examples. State its sets, domains, relation, assumptions and requested task inside the item; include the needed table or diagram there. If repeating a larger object is impractical, give an explicit clickable numbered reference and restate the data needed for the current question. Avoid “the previous example”, “the relation in the theorem” and undefined symbols carried across boxes.
- Explain transitions and mathematical steps. A roadmap listing upcoming topics does not explain why they are needed; motivate a new idea with a concrete problem or question.
- Introduce unfamiliar vocabulary when it first matters, including prerequisite mathematical vocabulary. Use `[**term**]{.term}` for the shared term styling, without relying on colour alone.

### Definitions, statements and teaching boxes

- Prefer explicit set difference `X \setminus Y` in examples and calculations. Reserve `Y^c` mainly for proofs with an understood domain (do not reintroduce a named U into such proof statements or solutions), or occasional examples where that domain is clear. Do not ask students to enumerate complements of finite toy sets; use `U \setminus A` when U is specified. Define `A^c={x | x∉A}` with x ranging over the understood fixed domain, without implying that a complement must be infinite. An arbitrary explicit difference `U \setminus A` is not automatically `A^c`; do not silently identify its U with the ambient domain.
- Definition boxes and model definitions contain only the defining object, domain, conditions and notation. Do not include examples, consequences, proofs, misconceptions or explanatory commentary; put those in separate teaching boxes. Definition-writing prompts ask only for the definition. For a law, theorem or method, ask for its statement or rule instead.
- Record the provenance of every new or revised definition in [`Resources/Definition_Sources.md`](../Resources/Definition_Sources.md). Distinguish self-written wording, adaptation and quotation; identify the actual source, its language and a precise URL or book edition and page/section. For Wikipedia, state the language edition. If earlier provenance cannot be verified, say so; never infer attribution from a general bibliography. Keep this authoring record outside student-facing definitions.
- Define what the object is and what distinguishes it before explaining its notation. A correct formula or motivating example does not replace a missing defining sentence. State an equality criterion when it is part of specifying the object.
- Start from familiar objects and introduce new terminology afterward. For an ordered pair: two elements, not necessarily distinct, written in an order that matters; then name the first and second components. Do not substitute unexplained words such as “components” or “structure” for that explanation.
- Emphasize the defined term and the essential distinctions. Keep typographic advice separate from the definition. State boundary cases accurately: `(a,a)` has two component positions, while `{a,a}={a}` has one element; repeated entries in set notation are not forbidden.
- Use the existing boxes according to their mathematical and teaching purpose:

| Purpose | Box |
| --- | --- |
| Definition | `.thmdef` |
| Theorem or proposition | `.thmthm` or `.thmprp` |
| Proof, separate from its statement | `.thmproof` |
| Concrete illustration, including a standalone “למשל” passage | `.thmexm` |
| Caution, such as the effect of reversing Cartesian-product factors | `.thmwarn` (“שימו לב”) |
| Terminology or reusable method | `.thmterm` or `.thmmethod` |
| Explanation of a definition, statement, notation or its conditions | `.thmexpl` (“הסבר”) |
| Important point to remember or summary | `.thmkey` or `.thmsummary` |
| Self-test or question | `.thmchk` or `.thmqst` |
| Interactive activity or exploration | `.thmactivity` |
| Game | `.thmgame` |

- Keep terminology, method, “important to remember,” and similar teaching components. Rules about purpose and repetition govern their wording and placement, not their removal.
- Use `.thmexpl` for explanations, including the parts of a definition and what its conditions require or allow. It is unnumbered and displays its own document-and-magnifier illustration. Use no title when “הסבר” suffices; otherwise give a specific title. Reserve `.thmkey` for a short takeaway or reminder rather than an explanatory passage.
- An explanation must add understanding rather than restate the definition. Use small concrete examples to identify what each symbol or position means, demonstrate why a condition is needed, and distinguish permitted from excluded cases.
- Place an illustrative example in its own adjacent box; do not bury it in running exposition or nest it inside a warning. Keep a general statement, its proof and its concrete calculations distinct.

### Examples and learning sequence

- Develop each concept with brief natural motivation, a precise definition or theorem with an understandable proof where applicable, and an explanation box (`.thmexpl`) unpacking its conditions with small examples and boundary cases. Use local understanding checks, richer examples, purposeful activities and worked questions to develop understanding. These are teaching components, not a fixed sequence: interweave them according to what the reader needs at each point, respecting prerequisites. An explanation box may supply the first illustration. Vary adjacent examples. Reuse one object only for a deliberate comparison, with the complete data supplied locally; do not define a background example once and implicitly reuse it throughout a subsection.
- Show why an assumption is needed or what changes without it when that helps understanding. Discuss weaker assumptions and generalizations only when they serve the current explanation; do not add difficulty for its own sake.
- Place each self-check where the reader has enough explanation or examples to attempt it meaningfully. It may follow a basic example or appear between parts of an explanation. Dependent definitions may share self-checks and worked questions; illustrate each definition where the example helps clarify it.
- Every substantial concept needs several local questions that test its definition, including boundary cases and what the conditions do or do not require. Keep these checks beside the concept in the lecture. Definition-writing prompts belong to the separate exercise sheets, with an independently revealable model definition, without grading or a checklist. Put numerical and understanding questions in separately numbered exercises immediately after the corresponding definition-writing exercise. Keep combined exercises after their prerequisite concepts and retain their internal difficulty order; do not add recall-writing fields to the main lecture. Vary the concrete numbers, sets and relations in nearby exercises. When definitions change, update the matching `chapter1-concepts.js`, `chapter2-concepts.js` or `chapter3-concepts.js` entry and its local check together.
- Within an understanding exercise, use fresh sets for a calculation following membership questions; do not ask students to calculate the same intersection, union or other operation whose membership they just checked. Give number-placement diagrams their own data too. Venn shading exercises expose their diagram and check/reset/reveal controls directly, without stage navigation or progress labels.
- Self-tests must check core understanding. Solved questions and activities must be clear, illuminating and enjoyable; do not add activities merely to fill a slot.
- Use “פעילות אינטראקטיבית” / `.thmactivity` for interactive exploration, manipulation or construction. Interactivity and graphical feedback alone do not make something a game. Reserve “משחק” / `.thmgame` for a deliberate game with a goal, rules and a meaningful challenge. An ordinary question with input controls remains a question. The Cartesian-product card activity is an accepted example of a game.
- Keep teaching self-checks, activities and worked questions beside the concepts they develop. A worked teaching question uses `.thmexm` with student input and a separate folded solution; an independent exercise with a solution reveal does not replace it. Independent `.thmqst` exercises, together with hints and solutions, belong under `### תרגילים` at the end of their numbered section. Split mixed practice by prerequisites and preserve stable reference IDs when moving content.
- Within each section, order exercises by difficulty: short yes/no and multiple-choice checks first, then calculations, translations and constructions, and proofs last. Order proofs from short direct arguments to longer arguments, contradiction and cases. Judge the whole task, not just its input widget; keep dependent parts and their hints and solutions together, and update wording that assumes an earlier exercise has already been solved.
- Start each labelled exercise part (א, ב, ג, etc.) in its own paragraph, including part א after the introductory data. In Markdown, use a blank line before the label; a single newline does not produce a new rendered line. Check this in both interactive HTML and the printable PDF.
- Exercises (`.thmqst`) are labelled `תרגיל 1`, `תרגיל 2`, etc., restarting at 1 in every `##` section. Other numbered teaching boxes share a separate `chapter.section.item` counter; self-tests remain unnumbered. Generate reference labels from stable IDs instead of hardcoding numbers.
- Remove poetic, playful, suspenseful or vague exercise titles. Use the exercise number alone unless a short, literal title identifies the mathematical concept or task. Examples may retain useful titles. Preserve numbered labels and stable reference IDs.

### Proofs and counting arguments

- Explain why each inference follows. Identify the objects being considered, use the stated assumptions, and conclude the actual claim. Do not compress an argument into an unexplained formula. Do not add a detour that expands and immediately reconstructs the conclusion: in a relation inclusion proof, deriving `x ∈ A × B` from a given inclusion already establishes that x is a suitable ordered pair. Explain that meaning beside the proof when useful, without requiring a second component-by-component proof of the same membership.
- In a counting proof, say what is counted, how many choices or groups there are, how many objects each contributes, and why every object is counted exactly once.
- Explain the operation that produces the total. For Cartesian-product cardinality, use an `.thmexpl` counting explanation: each first element gives exactly `|B|` distinct pairs, and groups with different first elements are disjoint. Make the analogy explicit: an element of A represents a child; the pairs beginning with that element represent that child's candies. There are `|A|` children with `|B|` candies each. Lead with a labelled illustration and a small concrete count before generalizing; avoid presenting the explanation as a formal proof with set-builder cardinalities. Include the zero case. Postpone the formal proof until bijections and induction are available; do not introduce indexed union/intersection or sigma notation here merely to dress up the counting explanation.

### Student input and model solutions

- Every answerable part of an exercise, self-test **or solved question** must accept student input whenever feasible. A heading such as “שאלות פתורות” does not exempt a question from this requirement. A hint, solution reveal or input for only the first part is insufficient. Supply appropriate input, checking, useful feedback and retry for each requested answer; keep the model solution folded separately.
- In examples, make answer/solution reveal directly accessible outside the folded student-input controls. Label these controls “מילוי ובדיקה”. The shared example initializer adds “הצגת פתרון מלא” / “הסתרת הפתרון המלא” to worked examples; one click opens all authored solution parts, without opening input controls or unlocking dependent stages. The lecturer must be able to show the complete answer and explanation without entering an answer, passing a checker or completing earlier stages. Preserve optional student input; revealing an answer fills its corresponding fields or selects its correct options, while keeping them editable; it does not count as an independently checked student solution. Opening a proof example preserves the student’s proof. Authored folded solutions must also cover later parts of staged examples.
- Preserve the dependency between parts. When a question asks students to construct a set/relation and then decide membership, use two stages: first accept and check the set of ordered pairs; then show a separate yes/no choice for each membership question. Do not replace the construction with multiple choice, or omit the membership input. Changing or resetting the first answer must clear and hide the dependent answers until the first stage is checked again. Revealing a solution fills the model answer but must not mark a stage complete; the student can edit it and use the ordinary check button. A follow-up must require a meaningful inference, not ask the student to restate an option just selected. When comparing additional facts, say explicitly whether they are considered separately or together.
- Reuse existing answer widgets and the editable proof engine. A proof task should let the student write and justify steps, not merely reveal or arrange a predefined proof. The set proof engine accepts symbolic ordered pairs, Cartesian products and arbitrary-pair quantifiers; use it for relation closure proofs in §3.2. It supports repeated equivalent reformulations of the goal, interleaved with deductions from givens, and requires a checked connection from proved facts back to the goal. Goal formulations are never premises. The remaining `.relation-proof` widgets assemble supplied lines and justifications; do not describe these as editable mathematical proof assistants. Every proof widget has an adjacent folded prose proof.
- Use one exercise presentation in the main lectures and exported sheets: ordinary question paragraphs, Hebrew part labels, inline typeset formulas and the shared answer controls. Do not surround one widget family with an additional white card or coloured data banner. In true/false claims that ask for a counterexample, choosing false must reveal editable sets and check the student's example; do not replace construction by choosing a supplied example or add a robot narrative.
- For a short multiple-choice list, show selectable buttons rather than a dropdown; the shared widgets use buttons for up to four options. Keep answer checking, reset and a folded explanation. Yes/no questions use two buttons. Numeric answers still use input fields.
- Every proof-engine exercise must also have a folded, textbook-style written proof. Use connected mathematical prose, with formulas and explicit transitions, following essentially the same reasoning, cases and conclusions as the engine’s model solution. It must read as a proof, not as a transcript of interface actions or numbered engine rows.
- Keep the written proof and engine models synchronized. Preserve the primary `written-proof-<exercise-id>` foldable. When there are useful common strategies, offer them as named example solutions and add matching folded prose with stable suffixes, such as `-contradiction` or `-equivalence`. Each solution must use only rules available at that point in the lectures, reach the same goal, and be checked by the same engine as student work. Switching examples or comparing them must preserve the student's work.
- A student proof workspace begins with the actual assumptions and one full goal. Do not preselect double inclusion or split equality into compulsory tabs. Let students restate equality as two inclusions or equivalence of membership, open quantified/conditional goals, choose subgoals, and interleave goal restatements with deductions. A goal is never a premise; assumptions opened from it have explicit scope and must be discharged.
- Do not combine opening a set definition with logical inference. From `x∈A∩B`, first write `x∈A ∧ x∈B`; extracting `x∈A` is a separate step. Apply the same principle to union, difference and other definitions, including double negation. Reject skipped steps in student work and expand them in example solutions. Do not weaken checks merely because a reference proof omitted a step.
- Folded prose proofs and solutions use separate paragraphs for the setup, each deduction, cases/directions and conclusion. Keep the intermediate steps; folded display is not a reason to condense the text. Put rule schemas and their source lists on separate lines.
- Display proofs as mathematical sentences: state the assumptions, explain each inference, and write the actual conclusion. Keep intermediate steps explicit; formal rule names and source identifiers belong in secondary details, not in place of an explanation. A formula or rule identifier alone does not explain a difficult step. Case branches end in the statement proved under their assumptions; joining exhaustive cases establishes that statement without the case assumptions. Do not require rewriting each branch conclusion as an implication. Existing implications may be used directly when they are already known.
- Mark rejected transitions at the attempted step and explain the failure. Keep completed case conclusions unavailable as ordinary facts until the cases have been joined; enforce enclosing assumptions and distinguish equivalent goal reformulations from established premises. Record confirmed rule defects, fixes, tested examples and remaining limitations in `../Resources/Proof_Assistant_Rule_Audit.md`.

### Hebrew and mathematical direction

- RTL Hebrew. Following the other books, sentence-ending punctuation right after inline math goes **inside** the math at its start (`$.x$`, `$,x$`).
- **Hebrew inside formulas:** write `\heb{דנה}`, `\heb{וגם}`, etc., in normal Hebrew reading order. Keep surrounding mathematics LTR; put each Hebrew label in its own `\heb{…}` and keep mathematical symbols outside it. Do not use bare `\text{…}` for Hebrew or reverse letters manually. As in the BGU calculus book, `_styles.html` defines `\heb` as `\text` and enables `mtextInheritFont` so MathJax renders a whole text run instead of reversed individual glyphs. The SVG export configurations must retain the same macro and font setting. During proofreading, check Hebrew labels, words, and names inside formulas as well as the direction of the formula as a whole. `tests/hebrew-math.test.mjs` guards this convention. A future native LaTeX/PDF edition needs the matching RTL macro from the calculus preamble; the HTML configuration alone does not configure XeLaTeX.
- Truth tables run RTL like the BGU book: the first variable is the rightmost column, rows are in the order TT…, the first variable changes slowest, and every column starts with T. The games' tables follow the same order.
- **Complete formulas in exercises:** every complete expression, including arithmetic operators, parentheses and coordinate commas, must occupy one LTR isolate. For example, `(x + 1, 4) = (3, y − 2)` is one unit; never isolate its individual pieces around `+`. In HTML widgets use the shared formula wrapper (`.m`/`.sets-math`, LTR and isolated); in plain-text prompts and feedback use the shared `readable()` formatter. Keep sentence-ending punctuation outside these LTR units: isolate `A × B`, then append the full stop in the surrounding Hebrew prose. This plain-text/HTML rule is distinct from the TeX punctuation convention above. Write normal source text; do not insert invisible direction controls manually or reverse the formula. During proofreading, check the full expression and its sentence boundary in prompts, feedback and revealed answers. When adding a new operator, extend the shared formatter if necessary and add a regression case, rather than patching individual prompts.

### Proofreading and verification

- Reread the changed passage in context, checking purpose, prerequisites, explicitness, mathematical correctness, meaningful emphasis and appropriate boxes.
- Also read each affected example/question independently: identify where every symbol and input object is defined, verify that its table/diagram is available locally or explicitly referenced, and ask whether the requested task is stated directly. For membership, ask whether the named pair belongs to the explicitly defined relation; do not write an incomplete prompt such as “in the table of R” when R is defined elsewhere.
- Check examples and solutions against their statements. Compare every affected prose proof with the engine model, including assumptions, case order, intermediate conclusions and final closure.
- Audit every instruction in a question (“write,” “find,” “is it a member?”, “prove,” “give a counterexample”) against its actual input and checker. Do this for the whole affected exercise section, including solved questions, before considering the work complete. A source check that merely finds one widget in a question is not enough to establish that all its parts are answerable.
- Try the student input and feedback. Check complete formula direction and sentence punctuation in prompts, answers and explanations. Source searches and automated tests do not establish visual correctness; report when browser verification is unavailable.

### Chapter-specific and implementation conventions

- **Relations terminology:** introduce “יחס בינארי” and its synonym “רלציה”. Use “יחס בין הקבוצות A,B” or “יחס בין A ל־B”, never “יחס מ־A ל־B”. When both components come from A, use “יחס על קבוצה A”. Apply this distinction in prose, prompts, hints, feedback, written proofs and interactive controls. Explain that the ordered positions still distinguish the roles of A and B. Introduce `a\mathrel{\not R}b` alongside `aRb`, explicitly equating it with `(a,b)\notin R`. Use the slashed relation letter in prose examples of non-related elements; the pair-membership notation remains available where it is clearer.
- Chapter 3 shared widgets live in `games/shared/relation-workshop.js`: exact set/number/pair answers; synchronized pair/arrow/matrix exploration; finite relation construction with witnesses for failed properties; guided proof construction; and Hasse construction checked against computed covers. A zero in a matrix means absence of a pair. For relations between A and B, rows are A and columns B; on A both orders are the same. For relations between A and B, use the same diagonal corner header in every static and interactive relation table: A at the lower left for rows, B at the upper right for columns, with a clearly drawn backslash spanning the square between them. For a relation on A, show a single A in the corner using `.relation-corner-single`, with no diagonal. Use the shared `.relation-corner` styling, not a small TeX set-difference/backslash glyph or visible row/column text. Keep the row/column meanings in the accessible label. A Hasse diagram omits loops and transitive edges from the drawing, not from its represented relation.


- **Quantifiers:** define `∀x P(x)` and `∃x P(x)` using the domain of the open statement. State the domain in words once per example; for several variables, state each variable's domain. Do not introduce a generic `D` or repeat domain membership beside every quantifier. Teach restricted quantifiers later, for an actual restriction to a named set inside an established domain. Keep this convention consistent in prose, formulas, exercises, checkers, hints, answer choices, and game feedback.

- **Relation drawing activity:** `.relation-drawing` uses `data-roster-display="check"` by default: the student’s relation S and its caption appear only after clicking בדיקה, including for an incorrect drawing. Adding/removing an arrow or resetting hides them until the next check. Stage changes retain each stage’s own checked state. Authors may opt into `"always"` for a representation demonstration or `"never"` to omit the roster. Keep this drawing exercise labelled פעילות אינטראקטיבית; a live calculated roster must not reveal the result while students are still constructing it.

- **Staged exercises:** `games/shared/relation-practice.js` initializes boxes marked with `data-staged-exercise`. Use that attribute on numbered teaching boxes: the numbering filter replaces their CSS classes, so an extra class alone is not a reliable initialization hook.

- **Substitution activity:** `.open-statement-game` is enhanced by `games/shared/open-statement.js`, imported into `book.bundle.js`. It distinguishes missing values from false results and replaces every occurrence of the same variable together. Without JavaScript, its written example remains visible.
- **Teaching order:** introduce statement names before open statements and `P(x)`. Explain truth tables before the first connective. For each connective: everyday meaning, definition together with its truth table, then visualization or game. Distinguish defining a connective from computing a compound statement using the established definitions. XOR uses both `⊕` and underlined `∨`; formula inputs accept `⊕`, `⊻` and `^`.
- **Logic comes first:** explain what a statement says and why it is true or false before using a circuit to illustrate it. Section 1.4 introduces propositions, open statements, domains and substitution without circuit terminology.
- **Pictures follow the chapter** (games/circuit/circuit.js, `view` per level):
  - `lamp`: the default for every introductory formula, including A and ¬A. One plain bulb is lit for true and dark for false. The same bulb is used in status icons.
  - `dual`: introduced at logical equivalence, starting with `dm-robot`. Each formula has a red/green signal, so agreement in every row is visible, including rows where both formulas are false. The green network represents φ and the red network represents ¬φ.
  - `switch`: the renderer still supports the older two-way-switch picture; the current levels do not use it.
  A lever moves all its contacts; hovering or focusing highlights them. The view test checks that levels before equivalence use bulbs and all three De Morgan comparisons use signals.
- **Truth values remain explicit:** T/F and the Hebrew words for true/false accompany the graphics. Early activities use lit/unlit bulbs; red/green signals are explained when equivalence is introduced. On signals, position and pedestrian figures provide additional cues besides colour. Variable tags avoid red and green.
- Games: plural imperative to the reader (״סמנו״, ״נסו״), feedback in the order *what you did → why it fails → what to try*, no timers and no penalties, every action available by click/keyboard, and colour never the only cue.
- The puzzles are original, in the spirit of Smullyan. The Smullyan PDF in `../Resources/` is a reference only and is not part of the site.

## Not yet done

- PDF edition (copy the `pdf:` block from the Ariel notes' `_quarto.yml`, then add static figures for the circuits).

- MathJax is still loaded from Quarto's CDN. The games themselves need nothing external.
