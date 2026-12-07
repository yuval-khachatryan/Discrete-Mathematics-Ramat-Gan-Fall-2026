// Definition-only recall for exported practice, aligned with the local Chapter 1 lecture.
export const CHAPTER1_CONCEPTS = [
  {
    "id": "ch1-argument",
    "title": "הנחות, מסקנה וטיעון",
    "section": "sec-consistency",
    "checkId": "check-definition-ch1-argument",
    "prompt": "<p>כתבו את ההגדרות של הנחות, מסקנה וטיעון.</p>",
    "answer": "<p>הנחות הן הטענות שמקבלים כנקודת מוצא.</p><p>מסקנה היא הטענה שמבקשים להצדיק בעזרת ההנחות.</p><p>טיעון מורכב מהנחות וממסקנה שמציעים להסיק מהן.</p>",
    "criteria": [
      "הנחות הן נקודת המוצא",
      "המסקנה היא מה שמבקשים להצדיק",
      "טיעון כולל את ההנחות ואת המסקנה"
    ]
  },
  {
    "id": "ch1-proposition",
    "title": "פסוק וערך אמת",
    "section": "sec-propositions",
    "checkId": "check-definition-ch1-proposition",
    "prompt": "<p>כתבו את ההגדרות של פסוק ושל ערך אמת.</p>",
    "answer": "<p>פסוק הוא משפט חיווי שהוא נכון או שגוי, אך לא שניהם.</p><p>ערך האמת של פסוק הוא אמת אם הפסוק נכון, ושקר אם הפסוק שגוי.</p>",
    "criteria": [
      "משפט חיווי",
      "ערך אמת יחיד: אמת או שקר",
      "גם משפט שגוי הוא פסוק"
    ]
  },
  {
    "id": "ch1-substitution",
    "title": "משתנה, ערך והצבה",
    "section": "sec-propositions",
    "checkId": "check-definition-ch1-substitution",
    "prompt": "<p>כתבו את ההגדרות של משתנה, ערך של משתנה והצבה.</p>",
    "answer": "<p>משתנה הוא סימן המשמש מקום לערך שאפשר לבחור.</p><p>ערך של משתנה הוא העצם שנבחר עבורו.</p><p>הצבה היא החלפת כל ההופעות של משתנה באותו ערך שנבחר עבורו.</p>",
    "criteria": [
      "בחירת ערך למשתנה",
      "החלפת כל ההופעות",
      "אותו ערך לכל הופעות המשתנה"
    ]
  },
  {
    "id": "ch1-domain",
    "title": "תחום של משתנה",
    "section": "sec-propositions",
    "checkId": "check-definition-ch1-domain",
    "prompt": "<p>כתבו את ההגדרה של תחום של משתנה.</p>",
    "answer": "<p>תחום של משתנה הוא אוסף הערכים שמותר להציב בו.</p>",
    "criteria": [
      "אוסף הערכים המותרים",
      "הצבה משתמשת בערך מן התחום"
    ]
  },
  {
    "id": "ch1-open-statement",
    "title": "פסוק פתוח",
    "section": "sec-propositions",
    "checkId": "check-definition-ch1-open-statement",
    "prompt": "<p>כתבו את ההגדרה של פסוק פתוח.</p>",
    "answer": "<p>פסוק פתוח הוא ביטוי המתאר טענה באמצעות משתנה אחד או יותר, שהצבת ערכים מן התחומים שלהם בו נותנת פסוק.</p>",
    "criteria": [
      "משתנה אחד או יותר",
      "ערכים נבחרים מן התחומים",
      "לאחר ההצבה מתקבל פסוק"
    ]
  },
  {
    "id": "ch1-connective",
    "title": "פסוק מורכב וקשר לוגי",
    "section": "sec-connectives",
    "checkId": "check-definition-ch1-connective",
    "prompt": "<p>כתבו את ההגדרות של פסוק מורכב ושל קשר לוגי.</p>",
    "answer": "<p>פסוק מורכב הוא פסוק שנבנה מפסוקים באמצעות קשרים לוגיים.</p><p>קשר לוגי הוא פעולה שקובעת את ערך האמת של הפסוק המתקבל מתוך ערכי האמת של הפסוקים שעליהם היא פועלת.</p>",
    "criteria": [
      "בנייה מפסוקים באמצעות קשרים",
      "כלל הקובע את ערך האמת מתוך ערכי החלקים"
    ]
  },
  {
    "id": "ch1-negation",
    "title": "שלילה",
    "section": "sec-connectives",
    "checkId": "check-definition-ch1-negation",
    "prompt": "<p>כתבו את ההגדרה של השלילה \\(\\neg P\\).</p>",
    "answer": "<p>השלילה \\(\\neg P\\) היא פסוק שאמת אם ורק אם \\(P\\) שקר.</p>",
    "criteria": [
      "שלילת פסוק שקר היא אמת",
      "שלילת פסוק אמת היא שקר"
    ]
  },
  {
    "id": "ch1-conjunction",
    "title": "וגם",
    "section": "sec-connectives",
    "checkId": "check-definition-ch1-conjunction",
    "prompt": "<p>כתבו את ההגדרה של הקשר ״וגם״, \\(P\\land Q\\).</p>",
    "answer": "<p>\\(P\\land Q\\) הוא פסוק שאמת אם ורק אם גם \\(P\\) וגם \\(Q\\) אמת.</p>",
    "criteria": [
      "אמת דורשת ששני הפסוקים אמת",
      "שקר באחד החלקים מספיק לתוצאה שקר"
    ]
  },
  {
    "id": "ch1-disjunction",
    "title": "או",
    "section": "sec-connectives",
    "checkId": "check-definition-ch1-disjunction",
    "prompt": "<p>כתבו את ההגדרה של הקשר ״או״, \\(P\\lor Q\\).</p>",
    "answer": "<p>\\(P\\lor Q\\) הוא פסוק שאמת אם ורק אם לפחות אחד מבין \\(P,Q\\) אמת.</p>",
    "criteria": [
      "לפחות אחד אמת",
      "גם שני פסוקים אמיתיים נותנים אמת",
      "שקר רק כאשר שניהם שקר"
    ]
  },
  {
    "id": "ch1-xor",
    "title": "או מפריד",
    "section": "sec-connectives",
    "checkId": "check-definition-ch1-xor",
    "prompt": "<p>כתבו את ההגדרה של הקשר ״או מפריד״, \\(P\\oplus Q\\).</p>",
    "answer": "<p>\\(P\\oplus Q\\) הוא פסוק שאמת אם ורק אם בדיוק אחד מבין \\(P,Q\\) אמת.</p>",
    "criteria": [
      "בדיוק אחד אמת",
      "שקר כאשר ערכי האמת שווים",
      "סימון חלופי עם קו מתחת לאו"
    ]
  },
  {
    "id": "ch1-truth-table",
    "title": "טבלת אמת",
    "section": "sec-complex-truth-tables",
    "checkId": "check-definition-ch1-truth-table",
    "prompt": "<p>כתבו את ההגדרה של טבלת אמת של נוסחה.</p>",
    "answer": "<p>טבלת אמת של נוסחה היא טבלה המציגה את כל צירופי ערכי האמת של האותיות בנוסחה ואת ערך האמת של הנוסחה בכל צירוף.</p>",
    "criteria": [
      "כל צירופי ערכי האמת",
      "תוצאה לכל צירוף",
      "2 בחזקת מספר האותיות השונות",
      "חזרה על אות אינה מוסיפה בחירה"
    ]
  },
  {
    "id": "ch1-tautology",
    "title": "טאוטולוגיה וסתירה",
    "section": "sec-complex-truth-tables",
    "checkId": "check-definition-ch1-tautology",
    "prompt": "<p>כתבו את ההגדרות של טאוטולוגיה ושל סתירה.</p>",
    "answer": "<p>טאוטולוגיה היא נוסחה שערך האמת שלה אמת בכל הצבה.</p><p>סתירה היא נוסחה שערך האמת שלה שקר בכל הצבה.</p>",
    "criteria": [
      "אמת בכל השורות לטאוטולוגיה",
      "שקר בכל השורות לסתירה",
      "הדרישה היא לכל הצבה"
    ]
  },
  {
    "id": "ch1-equivalence",
    "title": "שקילות לוגית",
    "section": "sec-demorgan",
    "checkId": "check-definition-ch1-equivalence",
    "prompt": "<p>כתבו את ההגדרה של שקילות לוגית בין שתי נוסחאות.</p>",
    "answer": "<p>שתי נוסחאות \\(P,Q\\) שקולות לוגית, ומסמנים \\(P\\equiv Q\\), אם הן מקבלות אותו ערך אמת בכל הצבה לאותיות המופיעות בהן.</p>",
    "criteria": [
      "אותו ערך אמת",
      "בכל הצבה משותפת",
      "הצבה מבדילה אחת מפריכה שקילות"
    ]
  },
  {
    "id": "ch1-demorgan",
    "title": "חוקי דה מורגן",
    "section": "sec-demorgan",
    "checkId": "check-definition-ch1-demorgan",
    "prompt": "<p>נסחו את שני חוקי דה מורגן.</p>",
    "answer": "<p>לכל שני פסוקים \\(P,Q\\):</p><p>\\(\\neg(P\\land Q)\\equiv\\neg P\\lor\\neg Q\\).</p><p>\\(\\neg(P\\lor Q)\\equiv\\neg P\\land\\neg Q\\).</p>",
    "criteria": [
      "שלילה של כל אחד משני הפסוקים",
      "החלפת וגם באו, ואו בוגם",
      "שלילת כל הביטוי באגף אחד ושקילות בין האגפים"
    ]
  },
  {
    "id": "ch1-implication",
    "title": "גרירה",
    "section": "sec-implication",
    "checkId": "check-definition-ch1-implication",
    "prompt": "<p>כתבו את ההגדרה של הגרירה \\(P\\to Q\\).</p>",
    "answer": "<p>\\(P\\to Q\\) הוא פסוק ששקר כאשר \\(P\\) אמת ו־\\(Q\\) שקר, ואמת בכל שאר המקרים.</p>",
    "criteria": [
      "P היא ההנחה ו־Q המסקנה",
      "שקר רק במצב אמת גורר שקר",
      "אמת בשלושת המצבים האחרים"
    ]
  },
  {
    "id": "ch1-necessary-sufficient",
    "title": "תנאי מספיק ותנאי הכרחי",
    "section": "sec-implication",
    "checkId": "check-definition-ch1-necessary-sufficient",
    "prompt": "<p>כתבו את ההגדרות של תנאי מספיק ושל תנאי הכרחי.</p>",
    "answer": "<p>\\(P\\) הוא תנאי מספיק ל־\\(Q\\) אם \\(P\\to Q\\).</p><p>\\(Q\\) הוא תנאי הכרחי ל־\\(P\\) אם \\(P\\to Q\\).</p>",
    "criteria": [
      "שני הניסוחים הם אותו כיוון גרירה",
      "מספיק מבטיח את המסקנה",
      "הכרחי נדרש לקיום ההנחה"
    ]
  },
  {
    "id": "ch1-converse",
    "title": "היפוך וגרירה נגדית",
    "section": "sec-implication",
    "checkId": "check-definition-ch1-converse",
    "prompt": "<p>כתבו את ההגדרות של ההיפוך ושל הגרירה הנגדית של \\(P\\to Q\\).</p>",
    "answer": "<p>ההיפוך של \\(P\\to Q\\) הוא \\(Q\\to P\\).</p><p>הגרירה הנגדית של \\(P\\to Q\\) היא \\(\\neg Q\\to\\neg P\\).</p>",
    "criteria": [
      "היפוך מחליף מקומות",
      "גרירה נגדית מחליפה ושוללת",
      "כתיבת שתי הגרירות בסדר הנכון"
    ]
  },
  {
    "id": "ch1-biconditional",
    "title": "אם ורק אם",
    "section": "sec-implication",
    "checkId": "check-definition-ch1-biconditional",
    "prompt": "<p>כתבו את ההגדרה של הקשר ״אם ורק אם״, \\(P\\leftrightarrow Q\\).</p>",
    "answer": "<p>\\(P\\leftrightarrow Q\\) הוא פסוק שאמת אם ורק אם ל־\\(P\\) ול־\\(Q\\) אותו ערך אמת.</p>",
    "criteria": [
      "שני כיווני הגרירה יחד",
      "אמת גם כששני הפסוקים שקר",
      "שקר כשהערכים שונים"
    ]
  },
  {
    "id": "ch1-formalization",
    "title": "הצרנה",
    "section": "sec-calculus",
    "checkId": "check-definition-ch1-formalization",
    "prompt": "<p>כתבו את ההגדרה של הצרנה.</p>",
    "answer": "<p>הצרנה היא ייצוג של משפט או טיעון באמצעות אותיות בעלות משמעות מוגדרת וקשרים לוגיים המבטאים את מבנה המשפט או הטיעון.</p>",
    "criteria": [
      "משמעות מפורשת לאותיות",
      "קשרים התואמים את הניסוח",
      "הפרדת נתונים ומסקנה בטיעון"
    ]
  },
  {
    "id": "ch1-validity",
    "title": "תקפות של טיעון",
    "section": "sec-calculus",
    "checkId": "check-definition-ch1-validity",
    "prompt": "<p>כתבו את ההגדרה של טיעון תקף.</p>",
    "answer": "<p>טיעון תקף הוא טיעון שבו המסקנה אמת בכל מצב שבו כל ההנחות אמת.</p>",
    "criteria": [
      "כל ההנחות אמת יחד",
      "המסקנה אמת בכל מצב כזה",
      "אין דרישה למסקנה בשורה עם הנחה שקרית"
    ]
  },
  {
    "id": "ch1-counterexample",
    "title": "דוגמה נגדית לתקפות",
    "section": "sec-calculus",
    "checkId": "check-definition-ch1-counterexample",
    "prompt": "<p>כתבו את ההגדרה של דוגמה נגדית לתקפות של טיעון.</p>",
    "answer": "<p>דוגמה נגדית לתקפות של טיעון היא הצבה שבה כל ההנחות אמת והמסקנה שקר.</p>",
    "criteria": [
      "כל ההנחות אמת",
      "המסקנה שקר",
      "אותה הצבה לכל הפסוקים"
    ]
  },
  {
    "id": "ch1-inference",
    "title": "כלל היסק והוכחה ישירה",
    "section": "sec-calculus",
    "checkId": "check-definition-ch1-inference",
    "prompt": "<p>כתבו מהו כלל היסק ותארו את שיטת ההוכחה הישירה.</p>",
    "answer": "<p>כלל היסק הוא צורה תקפה של מעבר מהנחות למסקנה.</p><p>בהוכחה ישירה מגיעים מן הנתונים אל המסקנה המבוקשת באמצעות צעדים, שכל אחד מהם נובע מן הנתונים או מצעדים קודמים לפי כלל מוצדק.</p>",
    "criteria": [
      "כלל שומר אמת כשההנחות אמת",
      "מתחילים בנתונים",
      "כל צעד מוצדק",
      "מגיעים למסקנה בלי להניח אותה"
    ]
  },
  {
    "id": "ch1-contradiction-proof",
    "title": "הוכחה בדרך השלילה",
    "section": "sec-calculus",
    "checkId": "check-definition-ch1-contradiction-proof",
    "prompt": "<p>תארו את שיטת ההוכחה בדרך השלילה.</p>",
    "answer": "<p>כדי להוכיח \\(P\\), מניחים זמנית \\(\\neg P\\), מסיקים סתירה מן ההנחה הזמנית ומהנתונים, סוגרים את ההנחה ומסיקים \\(P\\).</p>",
    "criteria": [
      "הנחת שלילת המטרה באופן זמני",
      "סתירה מנומקת עם הנתונים",
      "סגירת ההנחה והסקת המטרה",
      "אין להשאיר את ההנחה שנדחתה כנתון"
    ]
  },
  {
    "id": "ch1-cases-proof",
    "title": "הוכחה לפי מקרים",
    "section": "sec-calculus",
    "checkId": "check-definition-ch1-cases-proof",
    "prompt": "<p>תארו את שיטת ההוכחה לפי מקרים.</p>",
    "answer": "<p>בהוכחה לפי מקרים מחלקים את האפשרויות למקרים שמכסים את כולן, ומוכיחים את אותה מסקנה בכל מקרה בעזרת הנתונים והנחת המקרה.</p>",
    "criteria": [
      "המקרים מכסים את כל האפשרויות",
      "אותה מסקנה בכל מקרה",
      "אין להעביר הנחות בין מקרים",
      "המסקנה הסופית אינה תלויה במקרה"
    ]
  }
];
