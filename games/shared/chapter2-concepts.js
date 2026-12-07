// Definition-writing prompts belong to exercise sheets; local checks remain in the chapter.
export const CHAPTER2_CONCEPTS = [
  {
    "id": "concept-ch2-membership",
    "title": "קבוצה ושייכות",
    "section": "sec-sets-membership",
    "checkId": "check-definition-concept-ch2-membership",
    "prompt": "<p>הגדירו קבוצה ואת הסימון \\(x\\in A\\).</p>",
    "answer": "<p>קבוצה היא אוסף של עצמים שהשייכות אליו מוגדרת היטב. העצמים שבקבוצה נקראים איבריה. הסימון \\(x\\in A\\) מציין ש־\\(x\\) איבר של \\(A\\).</p>",
    "criteria": [
      "תיארתי אוסף של עצמים.",
      "הבהרתי שהשייכות מוגדרת היטב.",
      "הסברתי את סימוני השייכות ואי־השייכות."
    ]
  },
  {
    "id": "concept-ch2-cardinality",
    "title": "עצמה של קבוצה סופית",
    "section": "sec-sets-membership",
    "checkId": "check-definition-concept-ch2-cardinality",
    "prompt": "<p>הגדירו את העצמה \\(|A|\\) של קבוצה סופית \\(A\\).</p>",
    "answer": "<p>העצמה \\(|A|\\) של קבוצה סופית \\(A\\) היא מספר איבריה.</p>",
    "criteria": [
      "ציינתי מספר איברים שונים.",
      "הבחנתי בין הקבוצה למספר איבריה.",
      "ציינתי שחזרות אינן מוסיפות איברים."
    ]
  },
  {
    "id": "concept-ch2-empty",
    "title": "הקבוצה הריקה",
    "section": "sec-sets-membership",
    "checkId": "check-definition-concept-ch2-empty",
    "prompt": "<p>הגדירו את הקבוצה הריקה.</p>",
    "answer": "<p>הקבוצה הריקה, המסומנת \\(\\varnothing\\), היא הקבוצה שאין בה איברים.</p>",
    "criteria": [
      "כתבתי שאין איברים.",
      "ציינתי סימון ועצמה אפס.",
      "הבחנתי בין ריקה ליחידון המכיל אותה."
    ]
  },
  {
    "id": "concept-ch2-finite",
    "title": "קבוצה סופית וקבוצה אינסופית",
    "section": "sec-sets-membership",
    "checkId": "check-definition-concept-ch2-finite",
    "prompt": "<p>הגדירו קבוצה סופית וקבוצה אינסופית.</p>",
    "answer": "<p>קבוצה סופית היא קבוצה שבה בדיוק \\(n\\) איברים עבור מספר שלם \\(n\\ge0\\).</p><p>קבוצה אינסופית היא קבוצה שאינה סופית.</p>",
    "criteria": [
      "התייחסתי לכל האיברים.",
      "דרשתי סיום לאחר מספר סופי של צעדים.",
      "הגדרתי אינסופית כאינה סופית."
    ]
  },
  {
    "id": "concept-ch2-set-builder",
    "title": "תיאור קבוצה באמצעות תנאי",
    "section": "sec-sets-membership",
    "checkId": "check-definition-concept-ch2-set-builder",
    "prompt": "<p>כתבו את משמעות הסימון \\(\\{x\\in A\\mid P(x)\\}\\).</p>",
    "answer": "<p>\\(\\{x\\in A\\mid P(x)\\}\\) היא קבוצת כל האיברים \\(x\\) של \\(A\\) שעבורם \\(P(x)\\) אמת.</p>",
    "criteria": [
      "ציינתי שבוחרים מתוך A.",
      "דרשתי שהתנאי יהיה אמת.",
      "הבהרתי שנכללים כל האיברים המתאימים ורק הם."
    ]
  },
  {
    "id": "concept-ch2-forall",
    "title": "הכמת הכולל",
    "section": "sec-quantifiers",
    "checkId": "check-definition-concept-ch2-forall",
    "prompt": "<p>הגדירו את משמעות הכמת הכולל ב־\\(\\forall x\\,P(x)\\).</p>",
    "answer": "<p>\\(\\forall x\\,P(x)\\) אמת אם ורק אם \\(P(x)\\) אמת לכל \\(x\\) בתחום של \\(P(x)\\).</p>",
    "criteria": [
      "ציינתי כל ערך בתחום.",
      "דרשתי אמת של התנאי לכל ערך כזה.",
      "ציינתי שדוגמה נגדית אחת בתחום מספיקה."
    ]
  },
  {
    "id": "concept-ch2-exists",
    "title": "הכמת הישי",
    "section": "sec-quantifiers",
    "checkId": "check-definition-concept-ch2-exists",
    "prompt": "<p>הגדירו את משמעות הכמת הישי ב־\\(\\exists x\\,P(x)\\).</p>",
    "answer": "<p>\\(\\exists x\\,P(x)\\) אמת אם ורק אם קיים לפחות \\(x\\) אחד בתחום של \\(P(x)\\) שעבורו \\(P(x)\\) אמת.</p>",
    "criteria": [
      "כתבתי לפחות ערך אחד.",
      "דרשתי שהערך יהיה בתחום ויקיים את התנאי.",
      "הבהרתי שאין דרישה ליחידות."
    ]
  },
  {
    "id": "concept-ch2-free-bound",
    "title": "משתנה חופשי ומשתנה קשור",
    "section": "sec-quantifiers",
    "checkId": "check-definition-concept-ch2-free-bound",
    "prompt": "<p>הגדירו הופעה קשורה והופעה חופשית של משתנה.</p>",
    "answer": "<p>הופעה של משתנה קשורה אם היא נמצאת בתחום התחולה של כמת על אותו משתנה.</p><p>הופעה חופשית היא הופעה שאינה קשורה לכמת.</p>",
    "criteria": [
      "התייחסתי להופעות של המשתנה.",
      "התאמתי את שם המשתנה לכמת.",
      "בדקתי את תחולת הכמת."
    ]
  },
  {
    "id": "concept-ch2-restriction",
    "title": "כמת המוגבל לקבוצה",
    "section": "sec-quantifiers",
    "checkId": "check-definition-concept-ch2-restriction",
    "prompt": "<p>תהי \\(A\\) קבוצה של איברים בתחום של \\(P(x)\\). הגדירו את הסימונים \\(\\forall x\\in A\\,P(x)\\) ו־\\(\\exists x\\in A\\,P(x)\\).</p>",
    "answer": "<div class=\"math display\">\\[\\forall x\\in A\\,P(x)\\quad\\equiv\\quad\\forall x\\,((x\\in A)\\to P(x)).\\]</div><div class=\"math display\">\\[\\exists x\\in A\\,P(x)\\quad\\equiv\\quad\\exists x\\,((x\\in A)\\land P(x)).\\]</div>",
    "criteria": [
      "בכמת הכולל השתמשתי בגרירה.",
      "בכמת הישי השתמשתי בחיבור וגם.",
      "שמרתי על התחום המקורי של הפסוק הפתוח."
    ]
  },
  {
    "id": "concept-ch2-negation",
    "title": "שלילה של כמתים",
    "section": "sec-quantifiers",
    "checkId": "check-definition-concept-ch2-negation",
    "prompt": "<p>נסחו את שני כללי שלילת הכמתים.</p>",
    "answer": "<p>לפסוק פתוח \\(P(x)\\) בתחום נתון מתקיימות השקילויות:</p><div class=\"math display\">\\[\\neg\\forall x\\,P(x)\\quad\\equiv\\quad\\exists x\\,\\neg P(x).\\]</div><div class=\"math display\">\\[\\neg\\exists x\\,P(x)\\quad\\equiv\\quad\\forall x\\,\\neg P(x).\\]</div>",
    "criteria": [
      "החלפתי בין לכל וקיים.",
      "שללתי את התנאי.",
      "שמרתי על אותו תחום."
    ]
  },
  {
    "id": "concept-ch2-quantifier-order",
    "title": "סדר הכמתים",
    "section": "sec-quantifiers",
    "checkId": "check-definition-concept-ch2-quantifier-order",
    "prompt": "<p>כתבו את משמעות שתי הטענות \\(\\forall x\\,\\exists y\\,P(x,y)\\) ו־\\(\\exists y\\,\\forall x\\,P(x,y)\\), כאשר תחומי המשתנים נתונים.</p>",
    "answer": "<p>\\(\\forall x\\,\\exists y\\,P(x,y)\\) אמת אם ורק אם לכל \\(x\\) בתחום שלו קיים \\(y\\) בתחום שלו שעבורו \\(P(x,y)\\) אמת.</p><p>\\(\\exists y\\,\\forall x\\,P(x,y)\\) אמת אם ורק אם קיים \\(y\\) בתחום שלו שעבורו \\(P(x,y)\\) אמת לכל \\(x\\) בתחום שלו.</p>",
    "criteria": [
      "ציינתי שאפשר לבחור y לפי x בכתיבה הראשונה.",
      "דרשתי אותו y לכל x בכתיבה השנייה.",
      "שמרתי על תחומי המשתנים."
    ]
  },
  {
    "id": "concept-ch2-equality",
    "title": "שוויון קבוצות",
    "section": "sec-set-equality-inclusion",
    "checkId": "check-definition-concept-ch2-equality",
    "prompt": "<p>הגדירו שוויון של קבוצות \\(A,B\\).</p>",
    "answer": "<p>\\(A=B\\) אם ורק אם ל־\\(A\\) ול־\\(B\\) בדיוק אותם איברים.</p>",
    "criteria": [
      "דרשתי אותם איברים בדיוק.",
      "כללתי את שני כיווני ההכלה.",
      "לא הסתפקתי בשוויון מספרי האיברים."
    ]
  },
  {
    "id": "concept-ch2-subset",
    "title": "הכלה",
    "section": "sec-set-equality-inclusion",
    "checkId": "check-definition-concept-ch2-subset",
    "prompt": "<p>הגדירו את ההכלה \\(A\\subseteq B\\).</p>",
    "answer": "<p>\\(A\\subseteq B\\) אם ורק אם כל איבר של \\(A\\) שייך ל־\\(B\\).</p>",
    "criteria": [
      "דרשתי את התנאי לכל איבר של A.",
      "שמרתי על כיוון ההכלה.",
      "תיארתי איבר של A מחוץ ל־B כדוגמה נגדית."
    ]
  },
  {
    "id": "concept-ch2-proper-subset",
    "title": "הכלה ממש",
    "section": "sec-set-equality-inclusion",
    "checkId": "check-definition-concept-ch2-proper-subset",
    "prompt": "<p>הגדירו את ההכלה הממש \\(A\\subsetneq B\\).</p>",
    "answer": "<p>\\(A\\subsetneq B\\) אם ורק אם \\(A\\subseteq B\\) וגם \\(A\\ne B\\).</p>",
    "criteria": [
      "כללתי את ההכלה.",
      "דרשתי שהקבוצות יהיו שונות.",
      "מיקמתי את האיבר הנוסף ב־B ולא ב־A."
    ]
  },
  {
    "id": "concept-ch2-intersection",
    "title": "חיתוך",
    "section": "sec-union-intersection",
    "checkId": "check-definition-concept-ch2-intersection",
    "prompt": "<p>הגדירו את החיתוך \\(A\\cap B\\).</p>",
    "answer": "<p>החיתוך \\(A\\cap B\\) הוא קבוצת האיברים השייכים גם ל־\\(A\\) וגם ל־\\(B\\).</p><div class=\"math display\">\\[x\\in A\\cap B\\quad\\Longleftrightarrow\\quad x\\in A\\land x\\in B.\\]</div><div class=\"math display\">\\[A\\cap B=\\{x\\mid x\\in A\\land x\\in B\\}.\\]</div>",
    "criteria": [
      "דרשתי שייכות לשתי הקבוצות.",
      "השתמשתי ב״וגם״.",
      "ניסחתי תנאי הכרחי ומספיק."
    ]
  },
  {
    "id": "concept-ch2-union",
    "title": "איחוד",
    "section": "sec-union-intersection",
    "checkId": "check-definition-concept-ch2-union",
    "prompt": "<p>הגדירו את האיחוד \\(A\\cup B\\).</p>",
    "answer": "<p>האיחוד \\(A\\cup B\\) הוא קבוצת האיברים השייכים לפחות לאחת מן הקבוצות \\(A,B\\).</p><div class=\"math display\">\\[x\\in A\\cup B\\quad\\Longleftrightarrow\\quad x\\in A\\lor x\\in B.\\]</div><div class=\"math display\">\\[A\\cup B=\\{x\\mid x\\in A\\lor x\\in B\\}.\\]</div>",
    "criteria": [
      "דרשתי לפחות אחת.",
      "כללתי גם שייכות לשתיהן.",
      "השתמשתי ב״או״ כולל."
    ]
  },
  {
    "id": "concept-ch2-disjoint",
    "title": "קבוצות זרות",
    "section": "sec-union-intersection",
    "checkId": "check-definition-concept-ch2-disjoint",
    "prompt": "<p>הגדירו מתי קבוצות \\(A,B\\) זרות.</p>",
    "answer": "<p>הקבוצות \\(A,B\\) זרות אם אין להן איבר משותף, כלומר \\(A\\cap B=\\varnothing\\).</p>",
    "criteria": [
      "כתבתי שאין שום איבר משותף.",
      "ציינתי שהחיתוך ריק.",
      "הבחנתי בין זרות לבין אי־שוויון."
    ]
  },
  {
    "id": "concept-ch2-difference",
    "title": "הפרש קבוצות",
    "section": "sec-set-difference-complement",
    "checkId": "check-definition-concept-ch2-difference",
    "prompt": "<p>הגדירו את ההפרש \\(A\\setminus B\\).</p>",
    "answer": "<p>ההפרש \\(A\\setminus B\\) הוא קבוצת האיברים השייכים ל־\\(A\\) ואינם שייכים ל־\\(B\\).</p><div class=\"math display\">\\[x\\in A\\setminus B\\quad\\Longleftrightarrow\\quad x\\in A\\land x\\notin B.\\]</div><div class=\"math display\">\\[A\\setminus B=\\{x\\mid x\\in A\\land x\\notin B\\}.\\]</div>",
    "criteria": [
      "דרשתי שייכות ל־A.",
      "דרשתי אי־שייכות ל־B.",
      "שמרתי על סדר שתי הקבוצות."
    ]
  },
  {
    "id": "concept-ch2-complement",
    "title": "משלים",
    "section": "sec-set-difference-complement",
    "checkId": "check-definition-concept-ch2-complement",
    "prompt": "<p>בתחום דיון קבוע, הגדירו את המשלים \\(A^c\\) של קבוצה \\(A\\).</p>",
    "answer": "<p>המשלים \\(A^c\\) הוא קבוצת האיברים בתחום הדיון שאינם שייכים ל־\\(A\\).</p><div class=\"math display\">\\[A^c=\\{x\\mid x\\notin A\\}.\\]</div><div class=\"math display\">\\[x\\in A^c\\quad\\Longleftrightarrow\\quad x\\notin A.\\]</div>",
    "criteria": [
      "ציינתי תחום דיון קבוע.",
      "דרשתי אי־שייכות ל־A."
    ]
  },
  {
    "id": "concept-ch2-symmetric-difference",
    "title": "הפרש סימטרי",
    "section": "sec-set-difference-complement",
    "checkId": "check-definition-concept-ch2-symmetric-difference",
    "prompt": "<p>הגדירו את ההפרש הסימטרי \\(A\\triangle B\\).</p>",
    "answer": "<p>ההפרש הסימטרי הוא קבוצת האיברים השייכים בדיוק לאחת מן הקבוצות \\(A,B\\).</p><div class=\"math display\">\\[A\\triangle B=(A\\setminus B)\\cup(B\\setminus A).\\]</div><div class=\"math display\">\\[A\\triangle B=\\{x\\mid (x\\in A\\land x\\notin B)\\lor(x\\in B\\land x\\notin A)\\}.\\]</div>",
    "criteria": [
      "כתבתי בדיוק אחת.",
      "הוצאתי איברים משותפים.",
      "כתבתי איחוד של שני ההפרשים."
    ]
  },
  {
    "id": "concept-ch2-count-two",
    "title": "עקרון ההכלה וההדחה לשתי קבוצות",
    "section": "sec-inclusion-exclusion",
    "checkId": "check-definition-concept-ch2-count-two",
    "prompt": "<p>נסחו את עקרון ההכלה וההדחה לשתי קבוצות.</p>",
    "answer": "<p>לכל שתי קבוצות סופיות \\(A,B\\) מתקיים:</p><div class=\"math display\">\\[|A\\cup B|=|A|+|B|-|A\\cap B|.\\]</div>",
    "criteria": [
      "דרשתי קבוצות סופיות.",
      "כתבתי את כל איברי הנוסחה בסימנים הנכונים.",
      "הסברתי את הספירה הכפולה."
    ]
  },
  {
    "id": "concept-ch2-count-three",
    "title": "עקרון ההכלה וההדחה לשלוש קבוצות",
    "section": "sec-inclusion-exclusion",
    "checkId": "check-definition-concept-ch2-count-three",
    "prompt": "<p>נסחו את עקרון ההכלה וההדחה לשלוש קבוצות.</p>",
    "answer": "<p>לכל שלוש קבוצות סופיות \\(A,B,C\\) מתקיים:</p><div class=\"math display\">\\[|A\\cup B\\cup C|=|A|+|B|+|C|-|A\\cap B|-|A\\cap C|-|B\\cap C|+|A\\cap B\\cap C|.\\]</div>",
    "criteria": [
      "ציינתי סופיות.",
      "החסרתי את שלושת החיתוכים הזוגיים.",
      "הוספתי את החיתוך המשולש."
    ]
  },
  {
    "id": "concept-ch2-power-set",
    "title": "קבוצת החזקה",
    "section": "sec-power-set",
    "checkId": "check-definition-concept-ch2-power-set",
    "prompt": "<p>הגדירו את קבוצת החזקה \\(\\mathcal P(A)\\).</p>",
    "answer": "<p>\\(\\mathcal P(A)\\) היא קבוצת כל תת־הקבוצות של \\(A\\).</p><div class=\"math display\">\\[B\\in\\mathcal P(A)\\quad\\Longleftrightarrow\\quad B\\subseteq A.\\]</div><div class=\"math display\">\\[\\mathcal P(A)=\\{B\\mid B\\subseteq A\\}.\\]</div>",
    "criteria": [
      "כתבתי כל תת־הקבוצות.",
      "הבחנתי בין שייכות לקבוצת החזקה להכלה ב־A.",
      "כללתי את הריקה ואת A עצמה."
    ]
  },
  {
    "id": "concept-ch2-power-cardinality",
    "title": "עצמת קבוצת החזקה",
    "section": "sec-power-set",
    "checkId": "check-definition-concept-ch2-power-cardinality",
    "prompt": "<p>נסחו את הכלל לעצמת קבוצת החזקה של קבוצה סופית.</p>",
    "answer": "<p>לכל קבוצה סופית \\(A\\) מתקיים:</p><div class=\"math display\">\\[|\\mathcal P(A)|=2^{|A|}.\\]</div>",
    "criteria": [
      "דרשתי עצמה סופית n.",
      "כתבתי 2 בחזקת n ולא 2 כפול n.",
      "הסברתי לכלול או לא לכלול."
    ]
  }
];
