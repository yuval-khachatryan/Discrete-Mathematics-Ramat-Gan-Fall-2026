// Definition-writing prompts belong to interactive preparation sheets only.
export const CHAPTER3_CONCEPTS = [
  {
    "id": "ch3-ordered-pair",
    "title": "זוג סדור ושוויון זוגות",
    "section": "sec-cartesian-product",
    "checkId": "check-definition-ordered-pair",
    "prompt": "<p>כתבו את ההגדרה של זוג סדור ואת התנאי לשוויון שני זוגות סדורים.</p>",
    "answer": "<p>זוג סדור \\((a,b)\\) הוא זוג של איברים, שאינם בהכרח שונים, הכתובים בסדר מסוים: \\(a\\) הוא הרכיב הראשון ו־\\(b\\) הוא הרכיב השני.</p><div class=\"math display\">\\[(a,b)=(c,d)\\quad\\Longleftrightarrow\\quad a=c\\land b=d.\\]</div>",
    "criteria": [
      "ציינתי שיש חשיבות למקומות הרכיבים.",
      "אפשרתי שני רכיבים שווים.",
      "דרשתי שוויון בשני המקומות המתאימים."
    ]
  },
  {
    "id": "ch3-cartesian-product",
    "title": "מכפלה קרטזית",
    "section": "sec-cartesian-product",
    "checkId": "check-definition-cartesian-product",
    "prompt": "<p>הגדירו את המכפלה הקרטזית \\(A\\times B\\).</p>",
    "answer": "<p>המכפלה הקרטזית \\(A\\times B\\) היא קבוצת כל הזוגות הסדורים שהרכיב הראשון שלהם ב־\\(A\\) והרכיב השני ב־\\(B\\).</p><div class=\"math display\">\\[(a,b)\\in A\\times B\\quad\\Longleftrightarrow\\quad a\\in A\\land b\\in B.\\]</div><div class=\"math display\">\\[A\\times B=\\{(a,b)\\mid a\\in A\\land b\\in B\\}.\\]</div>",
    "criteria": [
      "תיארתי קבוצה של זוגות סדורים.",
      "הרכיב הראשון ב־A והשני ב־B.",
      "כללתי את כל הזוגות המתאימים."
    ]
  },
  {
    "id": "ch3-relation-between",
    "title": "יחס בין קבוצות",
    "section": "sec-relations-between-sets",
    "checkId": "check-definition-relation-between",
    "prompt": "<p>הגדירו יחס בינארי בין הקבוצות \\(A\\) ו־\\(B\\).</p>",
    "answer": "<p>יחס בינארי (רלציה) בין \\(A\\) ל־\\(B\\) הוא קבוצה \\(R\\) של זוגות סדורים המקיימת \\(R\\subseteq A\\times B\\).</p>",
    "criteria": [
      "כל איבר של R הוא זוג מתאים מהמכפלה.",
      "לא דרשתי לכלול את כל הזוגות או להשתמש בכל איבר.",
      "תרגמתי את שני סימוני היחס לשייכות ולאי־שייכות."
    ]
  },
  {
    "id": "ch3-empty-relation",
    "title": "היחס הריק והיחס המכיל את כל הזוגות",
    "section": "sec-relations-between-sets",
    "checkId": "check-definition-empty-relation",
    "prompt": "<p>תהיינה \\(A,B\\) קבוצות. הגדירו את היחס הריק בין \\(A\\) ל־\\(B\\) ואת היחס המכיל את כל הזוגות האפשריים בין הקבוצות.</p>",
    "answer": "<p>היחס הריק בין \\(A\\) ל־\\(B\\) הוא \\(R=\\varnothing\\), היחס שאינו מכיל אף זוג.</p><p>היחס המכיל את כל הזוגות האפשריים בין \\(A\\) ל־\\(B\\) הוא \\(R=A\\times B\\).</p>",
    "criteria": [
      "הבחנתי בין שום זוג לבין כל הזוגות האפשריים.",
      "ציינתי מדוע שתי הקבוצות מוכלות במכפלה."
    ]
  },
  {
    "id": "ch3-relation-representations",
    "title": "ייצוג יחס בחצים ובמטריצה",
    "section": "sec-relations-between-sets",
    "checkId": "check-definition-relation-representations",
    "prompt": "<p>יהי \\(R\\) יחס בין קבוצות סופיות \\(A,B\\). כתבו את כללי בניית תרשים החצים ומטריצת היחס.</p>",
    "answer": "<p>בתרשים החצים מציגים את כל איברי \\(A\\) בצד אחד ואת כל איברי \\(B\\) בצד השני. מציירים חץ מהעותק של \\(a\\) בצד \\(A\\) אל העותק של \\(b\\) בצד \\(B\\) אם ורק אם \\((a,b)\\in R\\).</p><p>במטריצת היחס מסדרים את איברי \\(A\\) ככותרות השורות ואת איברי \\(B\\) ככותרות העמודות. בתא שבשורה \\(a\\) ובעמודה \\(b\\) כותבים 1 אם \\((a,b)\\in R\\), ו־0 אם \\((a,b)\\notin R\\).</p>",
    "criteria": [
      "קישרתי חץ לזוג סדור ובכיוון הנכון.",
      "ציינתי שורות A ועמודות B ואת סדר האיברים.",
      "הבחנתי בין 1 לשייכות ובין 0 לאי־שייכות."
    ]
  },
  {
    "id": "ch3-relation-on-set",
    "title": "יחס על קבוצה",
    "section": "sec-relations-on-set",
    "checkId": "check-definition-relation-on-set",
    "prompt": "<p>הגדירו יחס על קבוצה \\(A\\).</p>",
    "answer": "<p>יחס על \\(A\\) הוא קבוצה \\(R\\) של זוגות סדורים המקיימת \\(R\\subseteq A\\times A\\).</p>",
    "criteria": [
      "שני הרכיבים נבחרים מאותה קבוצה A.",
      "הגדרתי תת־קבוצה של A×A.",
      "לא הוספתי דרישות כמו לולאות או חצים הפוכים."
    ]
  },
  {
    "id": "ch3-relation-graph",
    "title": "תרשים יחס, לולאה וקודקוד מבודד",
    "section": "sec-relations-on-set",
    "checkId": "check-definition-relation-graph",
    "prompt": "<p>יהי \\(R\\) יחס על קבוצה סופית \\(A\\). כתבו את כללי בניית תרשים היחס והגדירו לולאה וקודקוד מבודד.</p>",
    "answer": "<p>בתרשים היחס מציירים קודקוד לכל איבר של \\(A\\), וחץ מ־\\(a\\) אל \\(b\\) אם ורק אם \\((a,b)\\in R\\).</p><p>לולאה היא חץ שמתחיל ומסתיים באותו קודקוד.</p><p>קודקוד מבודד הוא קודקוד שאין חץ שמתחיל או מסתיים בו, לרבות לולאה.</p>",
    "criteria": [
      "כל איבר מיוצג גם אם אינו מופיע בשום זוג.",
      "כיוון החץ תואם את סדר רכיבי הזוג.",
      "לולאה פירושה זוג עם שני רכיבים שווים.",
      "למבודד אין חצים נכנסים, יוצאים או לולאה."
    ]
  },
  {
    "id": "ch3-reflexive",
    "title": "יחס רפלקסיבי",
    "section": "sec-relation-properties",
    "checkId": "check-definition-reflexive",
    "prompt": "<p>הגדירו יחס רפלקסיבי על קבוצה \\(A\\).</p>",
    "answer": "<p>יחס \\(R\\) על \\(A\\) הוא רפלקסיבי אם לכל \\(a\\in A\\) מתקיים \\(aRa\\).</p>",
    "criteria": [
      "הדרישה חלה על כל איבר של A.",
      "דרשתי את הזוג (a,a), ולא רק זוג כלשהו שמכיל את a."
    ]
  },
  {
    "id": "ch3-symmetric",
    "title": "יחס סימטרי",
    "section": "sec-relation-properties",
    "checkId": "check-definition-symmetric",
    "prompt": "<p>הגדירו יחס סימטרי על קבוצה \\(A\\).</p>",
    "answer": "<p>יחס \\(R\\) על \\(A\\) הוא סימטרי אם לכל \\(a,b\\in A\\), אם \\(aRb\\) אז \\(bRa\\).</p>",
    "criteria": [
      "ציינתי את הכמתים לכל a,b∈A.",
      "כתבתי גרירה משייכות הזוג לשייכות הזוג ההפוך.",
      "לא דרשתי שכל הזוגות יהיו ביחס."
    ]
  },
  {
    "id": "ch3-transitive",
    "title": "יחס טרנזיטיבי",
    "section": "sec-relation-properties",
    "checkId": "check-definition-transitive",
    "prompt": "<p>הגדירו יחס טרנזיטיבי על קבוצה \\(A\\).</p>",
    "answer": "<p>יחס \\(R\\) על \\(A\\) הוא טרנזיטיבי אם לכל \\(a,b,c\\in A\\), אם \\(aRb\\) וגם \\(bRc\\), אז \\(aRc\\).</p>",
    "criteria": [
      "דרשתי את שתי ההנחות יחד.",
      "הרכיב האמצעי הוא אותו b.",
      "המסקנה היא aRc; אפשר ש־a=c."
    ]
  },
  {
    "id": "ch3-antisymmetric",
    "title": "יחס אנטי־סימטרי",
    "section": "sec-relation-properties",
    "checkId": "check-definition-antisymmetric",
    "prompt": "<p>הגדירו יחס אנטי־סימטרי על קבוצה \\(A\\).</p>",
    "answer": "<p>יחס \\(R\\) על \\(A\\) הוא אנטי־סימטרי אם לכל \\(a,b\\in A\\), אם \\(aRb\\) וגם \\(bRa\\), אז \\(a=b\\).</p>",
    "criteria": [
      "כתבתי שתי הנחות יחד ומסקנה a=b.",
      "הבחנתי בין אנטי־סימטריות לבין היעדר סימטריות.",
      "לא אסרתי לולאות."
    ]
  },
  {
    "id": "ch3-identity",
    "title": "יחס הזהות",
    "section": "sec-identity-relation",
    "checkId": "check-definition-identity",
    "prompt": "<p>הגדירו את יחס הזהות \\(I_A\\) על קבוצה \\(A\\).</p>",
    "answer": "<p>יחס הזהות על \\(A\\) הוא</p><div class=\"math display\">\\[I_A=\\{(a,a)\\mid a\\in A\\}.\\]</div>",
    "criteria": [
      "כללתי לולאה לכל איבר.",
      "שללתי זוגות בין איברים שונים."
    ]
  },
  {
    "id": "ch3-partial-order",
    "title": "יחס סדר חלקי",
    "section": "sec-partial-orders",
    "checkId": "check-definition-partial-order",
    "prompt": "<p>הגדירו יחס סדר חלקי על קבוצה \\(A\\).</p>",
    "answer": "<p>יחס \\(R\\) על \\(A\\) הוא יחס סדר חלקי אם הוא מקיים את שלושת התנאים:</p><ul><li>רפלקסיביות: לכל \\(a\\in A\\), מתקיים \\(aRa\\).</li><li>אנטי־סימטריות: לכל \\(a,b\\in A\\), אם \\(aRb\\) וגם \\(bRa\\), אז \\(a=b\\).</li><li>טרנזיטיביות: לכל \\(a,b,c\\in A\\), אם \\(aRb\\) וגם \\(bRc\\), אז \\(aRc\\).</li></ul>",
    "criteria": [
      "ציינתי יחס על קבוצה נתונה.",
      "כללתי רפלקסיביות, אנטי־סימטריות וטרנזיטיביות.",
      "לא החלפתי אנטי־סימטריות בסימטריות."
    ]
  },
  {
    "id": "ch3-comparable",
    "title": "איברים בני־השוואה",
    "section": "sec-partial-orders",
    "checkId": "check-definition-comparable",
    "prompt": "<p>יהי \\(\\preceq\\) יחס סדר חלקי על \\(A\\). הגדירו מתי \\(a,b\\in A\\) הם בני־השוואה ומתי אינם בני־השוואה.</p>",
    "answer": "<p>האיברים \\(a,b\\in A\\) הם בני־השוואה ביחס \\(\\preceq\\) אם \\(a\\preceq b\\) או \\(b\\preceq a\\).</p><p>הם אינם בני־השוואה אם לא מתקיים \\(a\\preceq b\\) וגם לא מתקיים \\(b\\preceq a\\).</p>",
    "criteria": [
      "נדרש לפחות אחד משני כיווני ההשוואה.",
      "אי־השוואה פירושה ששני הכיוונים נכשלים."
    ]
  },
  {
    "id": "ch3-cover",
    "title": "כיסוי ביחס סדר",
    "section": "sec-hasse-diagrams",
    "checkId": "check-definition-cover",
    "prompt": "<p>יהי \\(\\preceq\\) יחס סדר חלקי על \\(A\\), ויהיו \\(a,b\\in A\\). הגדירו מתי \\(b\\) מכסה את \\(a\\).</p>",
    "answer": "<p>האיבר \\(b\\) מכסה את \\(a\\) אם \\(a\\preceq b\\), \\(a\\ne b\\), ואין \\(c\\in A\\), השונה מ־\\(a\\) ומ־\\(b\\), שעבורו \\(a\\preceq c\\) וגם \\(c\\preceq b\\).</p>",
    "criteria": [
      "ציינתי השוואה בכיוון a אל b ושני איברים שונים.",
      "שללתי איבר ביניים מתוך A לפי אותו יחס."
    ]
  },
  {
    "id": "ch3-hasse",
    "title": "דיאגרמת הסה",
    "section": "sec-hasse-diagrams",
    "checkId": "check-definition-hasse",
    "prompt": "<p>כתבו את כללי בניית דיאגרמת הסה של יחס סדר חלקי על קבוצה סופית \\(A\\).</p>",
    "answer": "<p>בדיאגרמת הסה של יחס סדר חלקי על קבוצה סופית \\(A\\), מציירים קודקוד לכל איבר של \\(A\\). מחברים \\(a\\) אל \\(b\\) בקטע ללא ראש חץ אם ורק אם \\(b\\) מכסה את \\(a\\), וממקמים את \\(b\\) גבוה יותר מ־\\(a\\).</p>",
    "criteria": [
      "כל איבר מקבל קודקוד, גם אם הוא מבודד.",
      "הקטעים מייצגים בדיוק כיסויים.",
      "השמטת לולאה מהציור אינה השמטתה מהיחס."
    ]
  },
  {
    "id": "ch3-equivalence",
    "title": "יחס שקילות",
    "section": "sec-equivalence-relations",
    "checkId": "check-definition-equivalence",
    "prompt": "<p>הגדירו יחס שקילות על קבוצה \\(A\\).</p>",
    "answer": "<p>יחס \\(R\\) על \\(A\\) הוא יחס שקילות אם הוא מקיים את שלושת התנאים:</p><ul><li>רפלקסיביות: לכל \\(a\\in A\\), מתקיים \\(aRa\\).</li><li>סימטריות: לכל \\(a,b\\in A\\), אם \\(aRb\\) אז \\(bRa\\).</li><li>טרנזיטיביות: לכל \\(a,b,c\\in A\\), אם \\(aRb\\) וגם \\(bRc\\), אז \\(aRc\\).</li></ul>",
    "criteria": [
      "כללתי את כל שלוש התכונות על אותה קבוצה.",
      "דרשתי סימטריות, ולא אנטי־סימטריות."
    ]
  },
  {
    "id": "ch3-equivalence-class",
    "title": "מחלקת שקילות",
    "section": "sec-equivalence-classes",
    "checkId": "check-definition-equivalence-class",
    "prompt": "<p>יהי \\(R\\) יחס שקילות על \\(A\\), ויהי \\(a\\in A\\). הגדירו את מחלקת השקילות \\([a]_R\\).</p>",
    "answer": "<p>מחלקת השקילות של \\(a\\) היא קבוצת כל האיברים של \\(A\\) השקולים ל־\\(a\\):</p><div class=\"math display\">\\[[a]_R=\\{x\\in A\\mid xRa\\}.\\]</div>",
    "criteria": [
      "האיברים במחלקה הם איברים של A, לא זוגות סדורים.",
      "כללתי בדיוק את האיברים השקולים לנציג."
    ]
  },
  {
    "id": "ch3-representative",
    "title": "נציג של מחלקת שקילות",
    "section": "sec-equivalence-classes",
    "checkId": "check-definition-representative",
    "prompt": "<p>יהי \\(R\\) יחס שקילות על \\(A\\), ותהי \\(C\\) מחלקת שקילות שלו. הגדירו נציג של \\(C\\).</p>",
    "answer": "<p>נציג של מחלקת השקילות \\(C\\) הוא איבר \\(a\\in C\\) שעבורו \\(C=[a]_R\\).</p>",
    "criteria": [
      "נציג הוא איבר במחלקה, ולא המחלקה עצמה.",
      "אפשרתי כמה נציגים לאותה מחלקה."
    ]
  },
  {
    "id": "ch3-partition",
    "title": "חלוקה של קבוצה",
    "section": "sec-equivalence-classes",
    "checkId": "check-definition-partition",
    "prompt": "<p>הגדירו חלוקה של קבוצה \\(A\\).</p>",
    "answer": "<p>חלוקה של \\(A\\) היא קבוצה \\(\\mathcal P\\) של תת־קבוצות של \\(A\\), המקיימת את שלושת התנאים:</p><ul><li>כל קבוצה ב־\\(\\mathcal P\\) אינה ריקה.</li><li>כל איבר של \\(A\\) שייך לפחות לאחת הקבוצות ב־\\(\\mathcal P\\).</li><li>כל שתי קבוצות שונות ב־\\(\\mathcal P\\) זרות זו לזו.</li></ul>",
    "criteria": [
      "כל חלק הוא תת־קבוצה לא ריקה של A.",
      "כל איבר של A נמצא בחלק.",
      "חלקים שונים אינם חולקים איבר."
    ]
  },
  {
    "id": "ch3-quotient-set",
    "title": "קבוצת המנה",
    "section": "sec-equivalence-classes",
    "checkId": "check-definition-quotient-set",
    "prompt": "<p>יהי \\(R\\) יחס שקילות על \\(A\\). הגדירו את קבוצת המנה \\(A/R\\).</p>",
    "answer": "<p>קבוצת המנה של \\(A\\) לפי \\(R\\) היא קבוצת כל מחלקות השקילות:</p><div class=\"math display\">\\[A/R=\\{[a]_R\\mid a\\in A\\}.\\]</div>",
    "criteria": [
      "איברי קבוצת המנה הם מחלקות, לא הנציגים עצמם.",
      "כללתי כל מחלקה פעם אחת בלבד."
    ]
  }
];
