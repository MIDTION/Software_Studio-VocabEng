begin;

insert into learning_private.exam_sets (slug, title, target_level, minutes, description) values
  ('academic-grammar-c1', 'Academic Grammar & Complex Syntax (C1)', 'C1', 15, 'Inversion, subjunctive mood, cleft clauses, mixed conditionals, and academic syntax precision.'),
  ('reading-inference-c1-c2', 'Academic Reading & Inference (C1–C2)', 'C1-C2', 18, 'Short dense academic passages testing logical inference, tone, and methodological critique.'),
  ('gre-ielts-collocation-c2', 'IELTS / GRE Collocation & Equivalence (C2)', 'C2', 15, 'High-difficulty GRE two-answer sentence equivalence and formal academic collocations.');

insert into learning_private.exam_items (
  exam_slug, position, skill, format, cefr,
  prompt, options, correct_indices, explanation, distractor_rationales
) values
  -- Set 3: academic-grammar-c1 (8 items)
  (
    'academic-grammar-c1', 1, 'grammar', 'cloze_academic', 'C1',
    'Scarcely ______ the longitudinal trial begun when unforeseen funding cuts forced a redesign.',
    '["had", "has", "did", "was"]'::jsonb,
    array[0]::smallint[],
    '"Scarcely + had + subject + past participle ... when" is the standard inverted past-perfect structure.',
    '{"1":"Present perfect conflicts with past \"forced\".","2":"\"did\" cannot pair with past participle \"begun\".","3":"Passive \"was ... begun\" changes the transitive active construction."}'::jsonb
  ),
  (
    'academic-grammar-c1', 2, 'grammar', 'single_choice', 'C1',
    'The ethics board insisted that every participant ______ informed of the secondary data policy prior to enrollment.',
    '["be", "is", "was", "would be"]'::jsonb,
    array[0]::smallint[],
    'Verbs of demand like "insist that" take the mandative subjunctive (base verb "be").',
    '{"1":"Indicative \"is\" is less formal and does not reflect the mandative subjunctive.","2":"Past indicative alters the formal requirement clause.","3":"Modal \"would\" is redundant after \"insisted that\"."}'::jsonb
  ),
  (
    'academic-grammar-c1', 3, 'grammar', 'cloze_academic', 'C1',
    'Were the university ______ the archive online, external scholars could verify the manuscripts immediately.',
    '["to digitize", "digitized", "digitizes", "digitizing"]'::jsonb,
    array[0]::smallint[],
    'Inverted second conditional uses "Were + subject + to-infinitive" to express a hypothetical present/future.',
    '{"1":"\"Were ... digitized\" would make it passive without an agent.","2":"Third-person singular verb cannot follow \"Were\".","3":"Participle breaks the conditional structure."}'::jsonb
  ),
  (
    'academic-grammar-c1', 4, 'grammar', 'single_choice', 'C1',
    '______ by repeated peer-review rejections, the researcher revised the entire theoretical framework.',
    '["Undeterred", "Undeterring", "Having undeterred", "Not deterring"]'::jsonb,
    array[0]::smallint[],
    '"Undeterred" functions as a past-participle/adjective clause modifying "the researcher".',
    '{"1":"Active participle implies the researcher was failing to deter someone else.","2":"\"Undeterred\" is an adjective, not a transitive verb here.","3":"Active form misassigns the agent."}'::jsonb
  ),
  (
    'academic-grammar-c1', 5, 'grammar', 'cloze_academic', 'C1',
    'It was the flawed baseline calibration, rather than sample size, ______ distorted the final regression.',
    '["that", "what", "whom", "where"]'::jsonb,
    array[0]::smallint[],
    'An it-cleft sentence ("It was X that ...") uses "that" to introduce the focused clause.',
    '{"1":"\"What\" cannot serve as a relative pronoun after an explicit noun phrase.","2":"\"Whom\" refers only to people in object position.","3":"\"Where\" denotes location rather than cause/subject."}'::jsonb
  ),
  (
    'academic-grammar-c1', 6, 'grammar', 'single_choice', 'C1',
    'No sooner had the keynote concluded ______ attendees crowded around the Q&A microphone.',
    '["than", "when", "that", "as"]'::jsonb,
    array[0]::smallint[],
    '"No sooner ... than" is a fixed correlative pair.',
    '{"1":"\"When\" pairs with \"hardly\" or \"scarcely\", not \"no sooner\".","2":"\"That\" is ungrammatical after comparative \"sooner\".","3":"\"As\" does not complete the comparative structure."}'::jsonb
  ),
  (
    'academic-grammar-c1', 7, 'grammar', 'cloze_academic', 'C1',
    'Much ______ I admire the ambition of the proposal, its timeline remains fiscally unrealistic.',
    '["as", "although", "despite", "however"]'::jsonb,
    array[0]::smallint[],
    '"Much as + subject + verb" expresses concession ("even though").',
    '{"1":"\"Although\" does not follow front-shifted \"Much\".","2":"\"Despite\" takes a noun phrase, not a finite clause.","3":"\"However\" modifies an adjective/adverb directly without \"as\"."}'::jsonb
  ),
  (
    'academic-grammar-c1', 8, 'grammar', 'single_choice', 'C1',
    'Seldom ______ such a decisive correlation between vocabulary depth and reading fluency.',
    '["have linguists observed", "linguists have observed", "observed linguists", "did linguists observed"]'::jsonb,
    array[0]::smallint[],
    'Negative/restrictive adverb "Seldom" at the start triggers subject-auxiliary inversion ("have linguists observed").',
    '{"1":"Lacks inversion after sentence-initial \"Seldom\".","2":"Main-verb inversion without auxiliary is ungrammatical.","3":"\"did\" must be followed by the base verb \"observe\", not \"observed\"."}'::jsonb
  ),

  -- Set 4: reading-inference-c1-c2 (8 items)
  (
    'reading-inference-c1-c2', 1, 'reading', 'single_choice', 'C1',
    'Passage: "Although bilingual speakers often retrieve individual words marginally more slowly in laboratory naming tasks, longitudinal studies link lifelong bilingualism to stronger executive control." What can be inferred?',
    '["Laboratory naming speed captures the entirety of language proficiency.", "Minor retrieval delays do not negate broader cognitive advantages.", "Bilingual speakers have smaller vocabularies than monolinguals.", "Executive control prevents speakers from learning two languages."]'::jsonb,
    array[1]::smallint[],
    'The contrast ("Although ... marginally more slowly ... link to stronger executive control") shows minor delays coexist with broader cognitive benefits.',
    '{"0":"Contradicts the passage''s broader longitudinal evidence.","2":"Vocabulary size is never claimed to be smaller.","3":"Reverses the stated positive relationship."}'::jsonb
  ),
  (
    'reading-inference-c1-c2', 2, 'reading', 'single_choice', 'C1',
    'Passage: "Replicating historical recipes is complicated by the fact that 18th-century authors omitted temperatures and ratios every apprentice was expected to know by instinct." Why do modern reproductions often fail?',
    '["Paper manuscripts have faded beyond legibility.", "Implicit tacit knowledge was left unwritten.", "18th-century ingredients no longer exist.", "Apprentices intentionally falsified measurements."]'::jsonb,
    array[1]::smallint[],
    'Basic ratios and temperatures were assumed tacit knowledge and omitted from written text.',
    '{"0":"Legibility is not mentioned.","2":"Ingredient extinction is not stated.","3":"Omission was due to shared expectation, not falsification."}'::jsonb
  ),
  (
    'reading-inference-c1-c2', 3, 'reading', 'single_choice', 'C2',
    'Passage: "Critics hailed the ordinance as a triumph of civic transparency, yet its compliance portals remained accessible only through legacy desktop browsers." The author''s tone toward the ordinance''s execution is best described as:',
    '["unreservedly enthusiastic", "wryly skeptical", "openly nostalgic", "indifferent"]'::jsonb,
    array[1]::smallint[],
    'Juxtaposing "triumph of civic transparency" with "only through legacy desktop browsers" highlights an ironic gap.',
    '{"0":"The \"yet\" clause undercuts the praise.","2":"There is no longing for the past.","3":"Pointing out the accessibility flaw is a deliberate critique."}'::jsonb
  ),
  (
    'reading-inference-c1-c2', 4, 'reading', 'single_choice', 'C1',
    'Passage: "When municipal transit agencies eliminated transfer fees, ridership surged on peripheral routes even though total fleet mileage barely changed." What does this suggest?',
    '["Fare structure influenced route choice independently of bus frequency.", "Agencies doubled the number of buses on peripheral lines.", "Higher fares always increase peripheral ridership.", "Total passenger trips declined after the policy."]'::jsonb,
    array[0]::smallint[],
    'Ridership rose without adding fleet mileage, indicating fare policy alone shifted travel behavior.',
    '{"1":"Fleet mileage barely changed.","2":"Eliminating fees lowered cost, not raised fares.","3":"Ridership surged rather than declined."}'::jsonb
  ),
  (
    'reading-inference-c1-c2', 5, 'reading', 'single_choice', 'C2',
    'Passage: "Far from rendering print dictionaries obsolete, corpus linguistics has forced lexicographers to confront how rapidly spoken usage outpaces prescriptive style guides." What is the primary impact of corpus linguistics mentioned here?',
    '["It has eliminated print publishing altogether.", "It has exposed the lag between prescriptive rules and actual usage.", "It has slowed the rate at which new words appear.", "It proved spoken usage follows formal style guides."]'::jsonb,
    array[1]::smallint[],
    '"Spoken usage outpaces prescriptive style guides" means real usage changes faster than rulebooks reflect.',
    '{"0":"Explicitly denied by \"Far from rendering print dictionaries obsolete\".","2":"Corpus linguistics observes speed; it does not slow it.","3":"States the exact opposite relationship."}'::jsonb
  ),
  (
    'reading-inference-c1-c2', 6, 'reading', 'single_choice', 'C1',
    'Passage: "Because the sensor array was calibrated solely in dry laboratory air, its coastal field readings exhibited systematic drift whenever relative humidity exceeded 80 percent." Which flaw undermines the field data?',
    '["Insufficient battery capacity during night shifts", "A mismatch between calibration conditions and deployment environment", "Deliberate tampering by coastal observers", "Lack of internet connectivity on the shore"]'::jsonb,
    array[1]::smallint[],
    'Dry-air calibration failed under >80% coastal humidity, showing environmental mismatch.',
    '{"0":"Power supply is not mentioned.","2":"Drift was systematic and environmental, not tampering.","3":"Connectivity is irrelevant to sensor drift."}'::jsonb
  ),
  (
    'reading-inference-c1-c2', 7, 'reading', 'single_choice', 'C2',
    'Passage: "Every simplification in a textbook model clarifies one mechanism at the cost of obscuring another; the danger arises only when students mistake the pedagogical map for the territory." What is the author''s central warning?',
    '["Textbooks should avoid using simplified models altogether.", "Learners may confuse instructional approximations with complete reality.", "Detailed territory maps are unhelpful for beginners.", "Pedagogical clarity always requires mathematical inaccuracy."]'::jsonb,
    array[1]::smallint[],
    '"Mistake the pedagogical map for the territory" warns against treating a teaching simplification as full reality.',
    '{"0":"Simplifications are recognized as useful for clarifying mechanisms.","2":"\"Map for the territory\" is a metaphor, not literal cartography.","3":"The passage discusses trade-offs in scope, not deliberate falsehood."}'::jsonb
  ),
  (
    'reading-inference-c1-c2', 8, 'reading', 'single_choice', 'C1',
    'Passage: "While initial adoption of the spaced-repetition app plateaued after two weeks, cohorts receiving contextual example sentences retained nearly double the vocabulary at week eight." What drove long-term retention?',
    '["Shorter daily study timers", "Learning words embedded in meaningful contexts", "Disabling review reminders after week two", "Testing only single-word translations"]'::jsonb,
    array[1]::smallint[],
    'Cohorts given "contextual example sentences" retained nearly twice as much vocabulary.',
    '{"0":"Timer length is not mentioned.","2":"Reminders are not discussed.","3":"Single-word translations lack the contextual sentences credited here."}'::jsonb
  ),

  -- Set 5: gre-ielts-collocation-c2 (8 items)
  (
    'gre-ielts-collocation-c2', 1, 'vocabulary', 'sentence_equivalence', 'C2',
    'Select TWO options that produce equivalent, coherent meanings: "Rather than ______ the committee''s concerns, the director''s dismissive memo only inflamed opposition."',
    '["allaying", "exacerbating", "assuaging", "fomenting", "validating", "cataloging"]'::jsonb,
    array[0, 2]::smallint[],
    'Both "allaying" and "assuaging" mean calming or easing concerns, contrasting with "inflamed opposition".',
    '{"1":"Exacerbating means worsening.","3":"Fomenting means stirring up trouble.","4":"Validating means confirming.","5":"Cataloging means listing systematically."}'::jsonb
  ),
  (
    'gre-ielts-collocation-c2', 2, 'vocabulary', 'sentence_equivalence', 'C2',
    'Select TWO options that produce equivalent, coherent meanings: "Though the essay''s prose appears ______, a careful reading reveals a tightly argued critique beneath its playful surface."',
    '["flippant", "ponderous", "frivolous", "didactic", "impenetrable", "austere"]'::jsonb,
    array[0, 2]::smallint[],
    'Both "flippant" and "frivolous" mean not serious/lightweight, matching "playful surface" and contrasting with "tightly argued critique".',
    '{"1":"Ponderous means heavy and dull.","3":"Didactic means overly instructive.","4":"Impenetrable means impossible to understand.","5":"Austere means stern and plain."}'::jsonb
  ),
  (
    'gre-ielts-collocation-c2', 3, 'vocabulary', 'cloze_academic', 'C2',
    'The diplomat''s memoir offers a ______ portrait of the summit, sparing neither allies nor adversaries from candid scrutiny.',
    '["unvarnished", "euphemistic", "sycophantic", "cursory"]'::jsonb,
    array[0]::smallint[],
    '"Unvarnished" means plain, candid, and unembellished—matching "sparing neither allies nor adversaries".',
    '{"1":"Euphemistic means softening harsh truths.","2":"Sycophantic means flattering powerful people.","3":"Cursory means brief and superficial."}'::jsonb
  ),
  (
    'gre-ielts-collocation-c2', 4, 'vocabulary', 'sentence_equivalence', 'C2',
    'Select TWO options that produce equivalent, coherent meanings: "Because the archival evidence is ______, historians hesitate to endorse any single narrative of the treaty''s collapse."',
    '["fragmentary", "exhaustive", "scant", "conclusive", "unimpeachable", "redundant"]'::jsonb,
    array[0, 2]::smallint[],
    'Both "fragmentary" and "scant" mean incomplete or sparse, explaining historians'' hesitation.',
    '{"1":"Exhaustive means complete.","3":"Conclusive means decisive.","4":"Unimpeachable means beyond doubt.","5":"Redundant means repetitive."}'::jsonb
  ),
  (
    'gre-ielts-collocation-c2', 5, 'vocabulary', 'single_choice', 'C2',
    'Choose the strongest academic collocation: "Longitudinal evidence ______ strong support to the hypothesis that early reading habits shape syntactic fluency."',
    '["lends", "donates", "deposits", "inflicts"]'::jsonb,
    array[0]::smallint[],
    '"Lend support to" is the standard idiomatic collocation in formal academic writing.',
    '{"1":"Donates does not collocate with support for a hypothesis.","2":"Deposits applies to physical matter or money.","3":"Inflicts collocates with harm or damage."}'::jsonb
  ),
  (
    'gre-ielts-collocation-c2', 6, 'vocabulary', 'sentence_equivalence', 'C2',
    'Select TWO options that produce equivalent, coherent meanings: "The reviewer praised the monograph''s ______ style, noting that every chapter conveyed complex theory without wasted words."',
    '["succinct", "prolix", "terse", "circuitous", "grandiose", "nebulous"]'::jsonb,
    array[0, 2]::smallint[],
    'Both "succinct" and "terse" mean brief and clearly expressed without wasted words.',
    '{"1":"Prolix means tediously wordy.","3":"Circuitous means roundabout.","4":"Grandiose means pompous.","5":"Nebulous means vague."}'::jsonb
  ),
  (
    'gre-ielts-collocation-c2', 7, 'vocabulary', 'cloze_academic', 'C2',
    'Far from being a ______ phenomenon, the shift toward remote graduate seminars has persisted well beyond the initial emergency.',
    '["transient", "perennial", "entrenched", "endemic"]'::jsonb,
    array[0]::smallint[],
    '"Transient" means temporary or short-lived, contrasting with "persisted well beyond".',
    '{"1":"Perennial means lasting or recurring continually.","2":"Entrenched means firmly established.","3":"Endemic means native or persistently present."}'::jsonb
  ),
  (
    'gre-ielts-collocation-c2', 8, 'vocabulary', 'single_choice', 'C1',
    'Choose the word that best fits formal academic register: "The panel sought to ______ the dispute before it delayed the grant disbursement."',
    '["arbitrate", "instigate", "prolong", "aggravate"]'::jsonb,
    array[0]::smallint[],
    '"Arbitrate" means formally settling a dispute between parties.',
    '{"1":"Instigate means start trouble.","2":"Prolong means extend a delay.","3":"Aggravate means make the dispute worse."}'::jsonb
  );

commit;