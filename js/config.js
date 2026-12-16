/* Program settings. Change the name here and it updates everywhere. */
window.COURSE_CONFIG = {
  programName: "Corporate Trainer Certification",
  orgName: "Academy for Training and Development",   // the academy that offers the program (never abbreviate it: "ATD" is the Association for Talent Development)
  programTagline: "A self-paced certification for corporate trainers, leaders and coaches",
  credentialName: "Certified Corporate Trainer",
  certIdPrefix: "CCT",
  certPackage: 1,          // which build issues the IDs: 1 = direct sales; each client company gets its own number (tools/certid.py package)
  certKey: "",  // program key for certification IDs; the website uses the same key to read them
  version: "0.19.1",
  passMark: 80,            // percent, module quizzes and certification exam
  quizAttempts: 3,
  simWeight: 30,           // percent of each module quiz score that comes from its branching simulation (js/content/sims.js); 0 = practice only
  examAttempts: 3,        // certification exam: first attempt plus 2 retakes
  examWaitMinutes: 60,    // minutes between certification exam attempts
  examRemediation: "all",  // after failing every attempt: "weak" = retake quizzes for areas under the pass mark, "all" = retake every module quiz
  certValidYears: 2,
  learningHours: 27,      // shown on the certificate
  lessonCount: 46,        // shown on the certificate
  signatory: "Milo Gonzalez",  // name under the signature (the cursive signature itself is SIG in app.js)
  signatoryTitle: "Founder and Program Director",
  weights: { quiz: 30, assignment: 10, capstone: 20, exam: 40 },
  reviewer: false,         // reviewer / presenter edition (EDITION=reviewer at build): everything unlocked, answers shown, no real certificates
  sample: true,           // free sample edition (EDITION=sample at build): first sampleOpen modules open, the rest previewed
  sampleOpen: 3,
  recert: false,           // recertification refresher (EDITION=recert at build): learner enters their current ID, the package checks it offline and issues a new ID on passing
  recertBefore: 6,         // months before expiry that renewal opens
  recertGrace: 3,          // months after expiry that renewal stays open; after that, the full program must be retaken
  recertPackage: false,    // refresher only: true = accept only IDs issued by this package (certPackage). Client keys already limit a package to its own IDs.
  website: false,          // members-only website edition (EDITION=website at build): progress saves to the member account, certificates are issued by the Academy (no program key in the page)
  fullCourseUrl: "",       // where "Get the full course" goes (the Academy site's enrollment page, once it exists)
  lockSequence: true,      // learners unlock lessons in order; add ?review=1 to the URL to browse freely
  storageKey: "ctc-sample-state-v1"
};
