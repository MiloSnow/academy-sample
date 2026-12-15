/* Course registry. Built modules (js/content/*.js) replace the outline entries below. */
window.COURSE = {
  modules: [],
  outline: [
    { id: "m0", number: 0, title: "Welcome and Orientation", minutes: 30 },
    { id: "m1", number: 1, title: "Foundations of Effective Training", minutes: 100 },
    { id: "m2", number: 2, title: "How Adults Learn", minutes: 160,
      lessons: ["Adult learning principles", "Andragogy: Knowles' six assumptions", "Experiential learning: Kolb's cycle", "Transformational learning: Mezirow", "Behaviorist, cognitive and humanist approaches", "Cognitivism and constructivism", "Social learning, humanism and connectivism", "Evidence-based learning: memory, spacing and retrieval"] },
    { id: "m3", number: 3, title: "Motivation, Barriers and Inclusive Design", minutes: 115,
      lessons: ["Learning assumptions to challenge", "Motivating adult learners", "Keller's ARCS model", "Multimodal design", "Inclusion and accessibility in training", "The whole learner: body, emotions and environment"] },
    { id: "m4", number: 4, title: "Designing Your Training", minutes: 160,
      lessons: ["Instructional design models: ADDIE and SAM", "Needs analysis basics", "Writing learning objectives: ABCD, SMART and Bloom", "Building training content", "Creating a session plan", "Organizing and structuring content", "Gagne's nine events of instruction"] },
    { id: "m5", number: 5, title: "The Learning Environment", minutes: 85,
      lessons: ["Framing effective learning environments", "Venue, room setup, light and equipment", "Virtual and hybrid delivery", "Creating a learning culture"] },
    { id: "m6", number: 6, title: "Facilitation and Communication", minutes: 130,
      lessons: ["Communication: plan, prepare, present", "Reading non-verbal cues", "Questioning for effective learning", "Active listening", "Emotional intelligence and adaptability"] },
    { id: "m7", number: 7, title: "Engaging and Managing Participants", minutes: 100,
      lessons: ["Getting participants involved", "Managing challengers and interrupters", "Giving effective feedback", "Coaching conversations"] },
    { id: "m8", number: 8, title: "Assessment, Evaluation and Transfer", minutes: 100,
      lessons: ["Assessing learning performance", "Designing assessments that match objectives", "Evaluating training: Kirkpatrick and ROI", "Supporting transfer of learning"] }
  ],
  addModule: function (m) { this.modules.push(m); }
};
