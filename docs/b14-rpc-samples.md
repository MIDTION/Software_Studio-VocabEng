# B13 & B14 — Verified Live Supabase Dev RPC Samples (Anonymized)

Captured from live Supabase dev (`dlzanvomievdgbtlsman`) and verified end-to-end on [vocabeng-eight.vercel.app](https://vocabeng-eight.vercel.app) with two disposable accounts (A populated, B empty), both cleaned up after verification.

## 1. B13 Two-Account Verification Summary

- **Account A**: Completed `present-simple` (5/5, +75 EXP), reloaded page (75 EXP persisted), completed `campus-calls` with signed WAV playback + post-submit transcript (105 EXP total), saved a vocabulary word in `get_root_universe`, and submitted `advanced-c1-c2-drill` (4/6, 67%, `B2`).
- **Account B**: Logged in after A logged out -> confirmed `0 EXP`, `skills.total === 0`, `get_advanced_exam_history() === []`, and `saved === false` across all vocabulary words.

## 2. `learning_overview()`

### Account A (Populated)
```json
{
  "xp": 105,
  "total": 4,
  "skills": {
    "grammar": {
      "total": 5,
      "correct": 5
    },
    "listening": {
      "total": 5,
      "correct": 2
    }
  },
  "lessons": [
    {
      "slug": "present-simple",
      "skill": "grammar",
      "title": "Present simple",
      "completed": true
    },
    {
      "slug": "campus-calls",
      "skill": "listening",
      "title": "Campus calls",
      "completed": true
    },
    {
      "slug": "past-simple",
      "skill": "grammar",
      "title": "Past simple",
      "completed": false
    },
    {
      "slug": "short-talks",
      "skill": "listening",
      "title": "Short talks",
      "completed": false
    }
  ],
  "completed": 2,
  "nextLesson": "past-simple"
}
```

### Account B (Empty — New Learner)
```json
{
  "xp": 0,
  "total": 4,
  "skills": {
    "grammar": {
      "total": 0,
      "correct": 0
    },
    "listening": {
      "total": 0,
      "correct": 0
    }
  },
  "lessons": [
    {
      "slug": "present-simple",
      "skill": "grammar",
      "title": "Present simple",
      "completed": false
    },
    {
      "slug": "campus-calls",
      "skill": "listening",
      "title": "Campus calls",
      "completed": false
    },
    {
      "slug": "past-simple",
      "skill": "grammar",
      "title": "Past simple",
      "completed": false
    },
    {
      "slug": "short-talks",
      "skill": "listening",
      "title": "Short talks",
      "completed": false
    }
  ],
  "completed": 0,
  "nextLesson": "present-simple"
}
```

> **Frontend Rule (B15 / FR-07):** When `skills[skill].total === 0`, display `"ยังไม่ได้ฝึก"` instead of `0%`. Level formula proposal: `1 + Math.floor(xp / 100)`.

## 3. `get_root_universe(p_cefr, p_query)`

### Filtered by `p_cefr: "C1", p_query: null` (Account B)
```json
{
  "words": [
    {
      "cefr": "C1",
      "slug": "credible",
      "word": "credible",
      "saved": false,
      "meaning": "able to be believed and convincing",
      "mastered": false,
      "morphemes": [
        {
          "form": "cred",
          "kind": "root",
          "slug": "cred",
          "meaning": "believe or trust"
        },
        {
          "form": "-able / -ible",
          "kind": "suffix",
          "slug": "able",
          "meaning": "capable of being"
        }
      ],
      "reviewCount": 0,
      "partOfSpeech": "adjective",
      "exampleSentence": "Every academic argument needs credible empirical evidence."
    },
    {
      "cefr": "C1",
      "slug": "reversible",
      "word": "reversible",
      "saved": false,
      "meaning": "capable of being undone or returned to a previous state",
      "mastered": false,
      "morphemes": [
        {
          "form": "re-",
          "kind": "prefix",
          "slug": "re",
          "meaning": "again or back"
        },
        {
          "form": "-able / -ible",
          "kind": "suffix",
          "slug": "able",
          "meaning": "capable of being"
        }
      ],
      "reviewCount": 0,
      "partOfSpeech": "adjective",
      "exampleSentence": "Ensure database changes remain reversible during staging tests."
    }
  ],
  "morphemes": [
    {
      "form": "contra-",
      "kind": "prefix",
      "slug": "contra",
      "origin": "Latin",
      "meaning": "against"
    },
    {
      "form": "in-",
      "kind": "prefix",
      "slug": "in",
      "origin": "Latin",
      "meaning": "into or upon"
    },
    {
      "form": "per-",
      "kind": "prefix",
      "slug": "per",
      "origin": "Latin",
      "meaning": "through"
    },
    {
      "form": "pre-",
      "kind": "prefix",
      "slug": "pre",
      "origin": "Latin",
      "meaning": "before"
    },
    {
      "form": "re-",
      "kind": "prefix",
      "slug": "re",
      "origin": "Latin",
      "meaning": "again or back"
    },
    {
      "form": "sub-",
      "kind": "prefix",
      "slug": "sub",
      "origin": "Latin",
      "meaning": "under"
    },
    {
      "form": "trans-",
      "kind": "prefix",
      "slug": "trans",
      "origin": "Latin",
      "meaning": "across"
    },
    {
      "form": "cred",
      "kind": "root",
      "slug": "cred",
      "origin": "Latin",
      "meaning": "believe or trust"
    },
    {
      "form": "dict",
      "kind": "root",
      "slug": "dict",
      "origin": "Latin",
      "meaning": "say or speak"
    },
    {
      "form": "port",
      "kind": "root",
      "slug": "port",
      "origin": "Latin",
      "meaning": "carry"
    },
    {
      "form": "scribe / script",
      "kind": "root",
      "slug": "scribe",
      "origin": "Latin",
      "meaning": "write"
    },
    {
      "form": "spect",
      "kind": "root",
      "slug": "spect",
      "origin": "Latin",
      "meaning": "look or see"
    },
    {
      "form": "-able / -ible",
      "kind": "suffix",
      "slug": "able",
      "origin": "Latin",
      "meaning": "capable of being"
    },
    {
      "form": "-ive",
      "kind": "suffix",
      "slug": "ive",
      "origin": "Latin",
      "meaning": "having the quality of"
    }
  ]
}
```

> **Frontend Rule (B16):** Match `words[].morphemes[].slug` against `morphemes[].slug`. When a search yields zero matches, `words` is `[]` while `morphemes` stays populated.

## 4. `get_advanced_exam_history()`

### Account A (Populated, newest first)
```json
[
  {
    "score": 4,
    "total": 6,
    "examSlug": "advanced-c1-c2-drill",
    "requestKey": "79828136-8861-404d-b8cb-02f42701bcab",
    "submittedAt": "2026-12-18T11:27:26.500426+00:00",
    "estimatedCefr": "B2",
    "accuracyPercent": 67,
    "durationSeconds": 0
  }
]
```

### Account B (Empty)
```json
[]
```

## 5. Error Payloads

```json
{
  "anon_learning_overview": {
    "code": "42501",
    "details": null,
    "hint": null,
    "message": "permission denied for function learning_overview"
  },
  "anon_get_root_universe": {
    "code": "42501",
    "details": null,
    "hint": null,
    "message": "permission denied for function get_root_universe"
  },
  "anon_get_advanced_exam_history": {
    "code": "42501",
    "details": null,
    "hint": null,
    "message": "permission denied for function get_advanced_exam_history"
  },
  "invalid_cefr": {
    "code": "22023",
    "details": null,
    "hint": null,
    "message": "Invalid CEFR level"
  }
}
```
